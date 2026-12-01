using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace DreamSkin;

// True native standalone Windows desktop application for DreamSkin Prism v4.1.0.
// - Instant dark-titlebar window (<50ms) with smooth 60fps breathing Obsidian Prism splash & live progress cues
// - Background async bootstrap (extracts payload / starts or reuses daemon / prepares WebView2 in parallel)
// - Custom high-DPI Prism icon on exe, titlebar, taskbar, Alt+Tab, and system tray
// - Single-instance window activation (re-opening brings existing desktop window to front)
// - Automatic graceful fallback to browser --app mode if WebView2 Runtime is absent
internal static class StudioTrayApp
{
	private static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
	private const string SingleInstanceMutexName = "Local\\DreamSkin_Prism_DesktopApp_Mutex_v4";
	private const string ShowWindowEventName = "Local\\DreamSkin_Prism_DesktopApp_Show_v4";

	[DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
	private static extern bool SetDllDirectory(string lpPathName);

	[DllImport("dwmapi.dll")]
	private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

	private static string webViewRuntimeDir = "";
	private static bool assemblyResolverHooked = false;

	internal sealed class DaemonBootResult
	{
		public string Url = "";
		public bool OwnsDaemon = false;
		public Process DaemonProcess = null;
		public string Error = "";
	}

	public static void Run()
	{
		string dataRoot = MainForm.DataRootPath;

		// Single-instance arbitration:
		// - Same exe double-clicked again: bring the running window to the front and exit.
		// - A different (newer/hotfixed) exe double-clicked while an old build sits in the tray:
		//   gracefully end the old instance and take over the mutex so the new build actually starts.
		bool createdNew = false;
		using Mutex instanceMutex = new Mutex(true, SingleInstanceMutexName, out createdNew);
		if (!createdNew && !TryReplaceOrActivateExisting(instanceMutex))
		{
			return;
		}

		// We own the single-instance mutex as the primary process now.
		WriteRunningInstance(dataRoot);
		try
		{
			RunPrimary(dataRoot);
		}
		finally
		{
			ClearRunningInstance(dataRoot);
		}
	}

	private static void RunPrimary(string dataRoot)
	{
		// Prepare WebView2 helper DLLs before constructing WebView2 types (fast no-op after first run)
		bool webViewDllReady = TryPrepareEmbeddedWebView2(dataRoot);
		if (webViewDllReady)
		{
			try
			{
				RunNativeDesktopShellWithInstantSplash(dataRoot);
				return;
			}
			catch
			{
				// Fall back seamlessly to app-mode window if WebView2 Runtime is missing on this machine
			}
		}

		// Rare fallback path: WebView2 Runtime unavailable
		DaemonBootResult boot = StartDaemonSync(dataRoot, null);
		if (!string.IsNullOrEmpty(boot.Error) || string.IsNullOrEmpty(boot.Url))
		{
			MessageBox.Show(string.IsNullOrEmpty(boot.Error) ? "无法启动梦境换肤后台管家。" : boot.Error, AppTitle, MessageBoxButtons.OK, MessageBoxIcon.Error);
			return;
		}
		OpenFallbackBrowserWindow(boot.Url);
		if (!boot.OwnsDaemon) return;

		using NotifyIcon tray = new NotifyIcon();
		tray.Text = AppTitle;
		tray.Icon = LoadTrayIcon();
		ContextMenuStrip menu = new ContextMenuStrip();
		menu.Items.Add("打开" + AppTitle, null, (_, _) => OpenFallbackBrowserWindow(boot.Url));
		menu.Items.Add(new ToolStripSeparator());
		menu.Items.Add("退出梦境换肤管家", null, (_, _) =>
		{
			tray.Visible = false;
			KillProcessTree(boot.DaemonProcess);
			TryKillReusedDaemonFromLock();
			Application.Exit();
		});
		tray.ContextMenuStrip = menu;
		tray.DoubleClick += (_, _) => OpenFallbackBrowserWindow(boot.Url);
		tray.Visible = true;

		Application.Run();
		KillProcessTree(boot.DaemonProcess);
	}

	internal static string InformationalVersion
	{
		get
		{
			try
			{
				object[] attrs = Assembly.GetExecutingAssembly().GetCustomAttributes(typeof(AssemblyInformationalVersionAttribute), false);
				if (attrs.Length > 0 && attrs[0] is AssemblyInformationalVersionAttribute iv && !string.IsNullOrWhiteSpace(iv.InformationalVersion))
				{
					string v = iv.InformationalVersion;
					int plus = v.IndexOf('+');
					return plus >= 0 ? v.Substring(0, plus) : v;
				}
				Version asm = Assembly.GetExecutingAssembly().GetName().Version;
				if (asm != null) return asm.ToString();
			}
			catch { }
			return "4.1.0";
		}
	}

	internal static string DisplayVersion
	{
		get
		{
			string full = InformationalVersion;
			string[] parts = full.Split('.');
			if (parts.Length >= 2 && parts[0].Length > 0 && parts[1].Length > 0) return parts[0] + "." + parts[1];
			return full;
		}
	}

	internal static string AppTitle => "梦境换肤 Prism " + DisplayVersion;

	private sealed class RunningInstance
	{
		public int pid;
		public string version = "";
		public string exePath = "";
		public long exeLen;
	}

	private static string RunningInstancePath => Path.Combine(MainForm.DataRootPath, "v4", "running-instance.json");

	private static RunningInstance CurrentInstance()
	{
		RunningInstance inst = new RunningInstance { pid = Process.GetCurrentProcess().Id, version = InformationalVersion };
		try
		{
			string exePath = Process.GetCurrentProcess().MainModule?.FileName ?? "";
			inst.exePath = exePath;
			if (!string.IsNullOrEmpty(exePath)) inst.exeLen = new FileInfo(exePath).Length;
		}
		catch { }
		return inst;
	}

	private static void WriteRunningInstance(string dataRoot)
	{
		try
		{
			string path = Path.Combine(dataRoot, "v4", "running-instance.json");
			Directory.CreateDirectory(Path.GetDirectoryName(path));
			File.WriteAllText(path, Json.Serialize(CurrentInstance()));
		}
		catch { }
	}

	private static void ClearRunningInstance(string dataRoot)
	{
		try
		{
			string path = Path.Combine(dataRoot, "v4", "running-instance.json");
			if (!File.Exists(path)) return;
			RunningInstance existing = Json.Deserialize<RunningInstance>(File.ReadAllText(path));
			if (existing != null && existing.pid > 0 && existing.pid != Process.GetCurrentProcess().Id) return;
			File.Delete(path);
		}
		catch { }
	}

	private static RunningInstance ReadRunningInstance()
	{
		try
		{
			if (!File.Exists(RunningInstancePath)) return null;
			return Json.Deserialize<RunningInstance>(File.ReadAllText(RunningInstancePath));
		}
		catch { return null; }
	}

	private static bool SameExecutable(RunningInstance a, RunningInstance b)
	{
		if (a == null || b == null) return false;
		return string.Equals(a.exePath ?? "", b.exePath ?? "", StringComparison.OrdinalIgnoreCase)
			&& string.Equals(a.version ?? "", b.version ?? "", StringComparison.Ordinal)
			&& a.exeLen == b.exeLen;
	}

	private static bool IsDreamSkinLauncherProcess(Process proc, string expectedExePath)
	{
		if (proc == null) return false;
		try
		{
			if (proc.Id == Process.GetCurrentProcess().Id) return false;
			string name = proc.ProcessName ?? "";
			string file = "";
			try { file = proc.MainModule?.FileName ?? ""; } catch { }
			if (!string.IsNullOrEmpty(expectedExePath) && !string.IsNullOrEmpty(file))
			{
				return string.Equals(file, expectedExePath, StringComparison.OrdinalIgnoreCase);
			}
			return name.IndexOf("梦境换肤", StringComparison.OrdinalIgnoreCase) >= 0
				|| name.IndexOf("DreamSkin", StringComparison.OrdinalIgnoreCase) >= 0;
		}
		catch { return false; }
	}

	private static Process FindLegacyDifferentLauncher(RunningInstance current)
	{
		try
		{
			foreach (Process p in Process.GetProcesses())
			{
				try
				{
					if (p.Id == current.pid) continue;
					string name = p.ProcessName ?? "";
					bool isDs = name.IndexOf("梦境换肤", StringComparison.OrdinalIgnoreCase) >= 0
						|| name.IndexOf("DreamSkin", StringComparison.OrdinalIgnoreCase) >= 0;
					if (!isDs) continue;
					string file = "";
					try { file = p.MainModule?.FileName ?? ""; } catch { }
					if (string.IsNullOrEmpty(file) || !string.Equals(file, current.exePath, StringComparison.OrdinalIgnoreCase))
					{
						return p;
					}
				}
				catch { }
			}
		}
		catch { }
		return null;
	}

	// Returns true when this process should continue as the primary instance.
	private static bool TryReplaceOrActivateExisting(Mutex instanceMutex)
	{
		RunningInstance running = ReadRunningInstance();
		RunningInstance current = CurrentInstance();
		Process oldProcess = null;

		if (running != null && running.pid > 0 && !SameExecutable(running, current))
		{
			try
			{
				Process candidate = Process.GetProcessById(running.pid);
				if (IsDreamSkinLauncherProcess(candidate, running.exePath)) oldProcess = candidate;
			}
			catch { }
		}
		else if (running == null)
		{
			// Upgrade from legacy v4.0 exe that never wrote running-instance.json
			oldProcess = FindLegacyDifferentLauncher(current);
		}

		if (oldProcess != null)
		{
			// A different (newer/hotfixed) build is running in the tray. End its process tree and take over.
			try
			{
				KillProcessTree(oldProcess);
				TryKillReusedDaemonFromLock();
			}
			catch { }

			DateTime deadline = DateTime.UtcNow.AddSeconds(2);
			while (DateTime.UtcNow < deadline)
			{
				try
				{
					if (instanceMutex.WaitOne(200)) return true;
				}
				catch (AbandonedMutexException)
				{
					return true;
				}
				catch
				{
					return false;
				}
			}
			return false;
		}

		// Same exe (or an unknown legacy instance): bring the existing window to the front, then exit.
		if (!SignalExistingWindow())
		{
			// Rapid double-click race: the holder may not have created its event yet.
			Thread.Sleep(200);
			SignalExistingWindow();
		}
		return false;
	}

	private static bool SignalExistingWindow()
	{
		try
		{
			using EventWaitHandle showEvt = EventWaitHandle.OpenExisting(ShowWindowEventName);
			showEvt.Set();
			return true;
		}
		catch
		{
			return false;
		}
	}

	internal static void KillProcessTree(Process process)
	{
		if (process == null) return;
		try { if (process.HasExited) return; } catch { return; }
		try
		{
			ProcessStartInfo psi = new ProcessStartInfo
			{
				FileName = "taskkill",
				Arguments = "/PID " + process.Id + " /T /F",
				UseShellExecute = false,
				CreateNoWindow = true,
				RedirectStandardOutput = true,
				RedirectStandardError = true,
			};
			using Process killer = Process.Start(psi);
			if (killer != null)
			{
				try { killer.WaitForExit(4000); } catch { }
			}
		}
		catch { }
		try { if (!process.HasExited) process.Kill(); } catch { }
	}

	// When this session merely reused a daemon started elsewhere, clean it up from the lock file
	// on an explicit full exit so no zombie node.exe is left behind.
	internal static void TryKillReusedDaemonFromLock()
	{
		try
		{
			string lockPath = Path.Combine(MainForm.DataRootPath, "v4", "daemon.lock.json");
			if (!File.Exists(lockPath)) return;
			var obj = Json.Deserialize<Dictionary<string, object>>(File.ReadAllText(lockPath));
			if (obj == null || !obj.TryGetValue("pid", out var pidObj)) return;
			if (pidObj == null || !int.TryParse(pidObj.ToString(), out int pid) || pid <= 0) return;
			Process proc = Process.GetProcessById(pid);
			string name = "";
			try { name = proc.ProcessName ?? ""; } catch { }
			if (!name.StartsWith("node", StringComparison.OrdinalIgnoreCase)) return;
			KillProcessTree(proc);
		}
		catch { }
	}

	internal static DaemonBootResult StartDaemonSync(string dataRoot, Action<string, int> reportStep)
	{
		var res = new DaemonBootResult();
		try
		{
			reportStep?.Invoke("正在唤醒棱镜核心文件…", 22);
			string appRoot = MainForm.FindAppRoot(dataRoot, null, out _);
			if (string.IsNullOrEmpty(appRoot))
			{
				res.Error = "未能释放梦境换肤核心文件，请检查磁盘空间或安全软件拦截。";
				return res;
			}

			reportStep?.Invoke("正在启动光学换肤管家…", 46);
			string nodeExe = MainForm.ResolveNodePath(appRoot, dataRoot);
			if (string.IsNullOrEmpty(nodeExe))
			{
				res.Error = "未找到可用的 Node 运行时。";
				return res;
			}
			string daemonScript = Path.Combine(appRoot, "src", "studio-daemon.mjs");
			if (!File.Exists(daemonScript)) daemonScript = Path.Combine(appRoot, "studio-daemon.mjs");
			if (!File.Exists(daemonScript))
			{
				res.Error = "未找到核心后台脚本：" + daemonScript;
				return res;
			}

			ProcessStartInfo psi = new ProcessStartInfo
			{
				FileName = nodeExe,
				Arguments = "\"" + daemonScript + "\"",
				UseShellExecute = false,
				CreateNoWindow = true,
				RedirectStandardOutput = true,
				RedirectStandardError = true,
				StandardOutputEncoding = Encoding.UTF8,
				StandardErrorEncoding = Encoding.UTF8,
				WorkingDirectory = appRoot,
			};
			psi.EnvironmentVariables["DREAMSKIN_LAUNCHER"] = Process.GetCurrentProcess().MainModule?.FileName ?? "";

			Process proc = Process.Start(psi);
			if (proc == null)
			{
				res.Error = "无法启动梦境换肤后台管家。";
				return res;
			}

			reportStep?.Invoke("正在识别本机 AI 软件与原版图标…", 68);
			string firstLine = proc.StandardOutput.ReadLine();
			if (string.IsNullOrWhiteSpace(firstLine))
			{
				string err = "";
				try { err = proc.StandardError.ReadToEnd(); } catch { }
				try { if (!proc.HasExited) proc.Kill(); } catch { }
				res.Error = "后台管家未能正常启动，请尝试重新打开或关闭安全软件拦截后重试。\n\n诊断详情：\n" + err;
				return res;
			}

			var obj = Json.Deserialize<Dictionary<string, object>>(firstLine);
			string url = "";
			string role = "primary";
			if (obj != null)
			{
				if (obj.TryGetValue("url", out var u) && u != null) url = u.ToString();
				if (obj.TryGetValue("role", out var r) && r != null) role = r.ToString();
			}
			if (string.IsNullOrEmpty(url))
			{
				try { if (!proc.HasExited) proc.Kill(); } catch { }
				res.Error = "后台返回数据异常：" + firstLine;
				return res;
			}

			res.Url = url;
			res.OwnsDaemon = !string.Equals(role, "reuse", StringComparison.OrdinalIgnoreCase);
			res.DaemonProcess = res.OwnsDaemon ? proc : null;
			reportStep?.Invoke("正在展开 6 层液态玻璃画境…", 88);
			return res;
		}
		catch (Exception ex)
		{
			res.Error = "启动失败：" + ex.Message;
			return res;
		}
	}

	[MethodImpl(MethodImplOptions.NoInlining)]
	private static void RunNativeDesktopShellWithInstantSplash(string dataRoot)
	{
		// Verify WebView2 Runtime exists before constructing Form
		string availVer = CoreWebView2Environment.GetAvailableBrowserVersionString();
		if (string.IsNullOrWhiteSpace(availVer))
		{
			throw new InvalidOperationException("WebView2 Runtime not installed");
		}

		Icon appIcon = LoadTrayIcon();
		using EventWaitHandle showEvent = new EventWaitHandle(false, EventResetMode.AutoReset, ShowWindowEventName);
		using StudioNativeWindow mainWin = new StudioNativeWindow(dataRoot, appIcon);
		using NotifyIcon tray = new NotifyIcon();
		tray.Text = AppTitle;
		tray.Icon = appIcon;

		bool realExit = false;
		bool shownTrayHint = false;

		Action bringToFront = () =>
		{
			if (mainWin.IsDisposed) return;
			if (mainWin.InvokeRequired)
			{
				try { mainWin.BeginInvoke((Action)(() => ActivateWindow(mainWin))); } catch { }
			}
			else
			{
				ActivateWindow(mainWin);
			}
		};

		// Listen for second-instance activation signal
		Thread signalThread = new Thread(() =>
		{
			while (!realExit)
			{
				try
				{
					if (showEvent.WaitOne(500))
					{
						if (!realExit) bringToFront();
					}
				}
				catch { break; }
			}
		}) { IsBackground = true };
		signalThread.Start();

		ContextMenuStrip menu = new ContextMenuStrip();
		menu.Items.Add("打开梦境换肤 Prism", null, (_, _) => bringToFront());
		menu.Items.Add("刷新界面", null, (_, _) => mainWin.ReloadStudio());
		menu.Items.Add(new ToolStripSeparator());
		menu.Items.Add("退出梦境换肤", null, (_, _) =>
		{
			realExit = true;
			tray.Visible = false;
			mainWin.AllowRealClose = true;
			mainWin.Close();
			Application.Exit();
		});
		tray.ContextMenuStrip = menu;
		tray.DoubleClick += (_, _) => bringToFront();
		tray.Visible = true;

		mainWin.FormClosing += (_, e) =>
		{
			if (!realExit && !mainWin.AllowRealClose && e.CloseReason == CloseReason.UserClosing)
			{
				e.Cancel = true;
				mainWin.Hide();
				if (!shownTrayHint)
				{
					shownTrayHint = true;
					try { tray.ShowBalloonTip(2400, "梦境换肤 Prism 已收至托盘", "后台仍在守护你的软件皮肤，双击右下角图标随时打开。", ToolTipIcon.None); } catch { }
				}
			}
		};

		Application.Run(mainWin);
		realExit = true;
		tray.Visible = false;
		mainWin.KillOwnedDaemon();
	}

	private static void ActivateWindow(Form form)
	{
		if (!form.Visible) form.Show();
		if (form.WindowState == FormWindowState.Minimized) form.WindowState = FormWindowState.Normal;
		form.TopMost = true;
		form.Activate();
		form.TopMost = false;
	}

	private static bool TryPrepareEmbeddedWebView2(string dataRoot)
	{
		try
		{
			string dir = Path.Combine(dataRoot, "runtime", "webview2-1.0.2903.40");
			Directory.CreateDirectory(dir);
			ExtractResourceIfMissing("DreamSkin.WebView2.Core.dll", Path.Combine(dir, "Microsoft.Web.WebView2.Core.dll"));
			ExtractResourceIfMissing("DreamSkin.WebView2.WinForms.dll", Path.Combine(dir, "Microsoft.Web.WebView2.WinForms.dll"));
			ExtractResourceIfMissing("DreamSkin.WebView2Loader.dll", Path.Combine(dir, "WebView2Loader.dll"));

			webViewRuntimeDir = dir;
			SetDllDirectory(dir);

			if (!assemblyResolverHooked)
			{
				assemblyResolverHooked = true;
				AppDomain.CurrentDomain.AssemblyResolve += (_, args) =>
				{
					try
					{
						string name = new AssemblyName(args.Name).Name + ".dll";
						string candidate = Path.Combine(webViewRuntimeDir, name);
						if (File.Exists(candidate)) return Assembly.LoadFrom(candidate);
					}
					catch { }
					return null;
				};
			}
			return File.Exists(Path.Combine(dir, "Microsoft.Web.WebView2.Core.dll"))
				&& File.Exists(Path.Combine(dir, "Microsoft.Web.WebView2.WinForms.dll"))
				&& File.Exists(Path.Combine(dir, "WebView2Loader.dll"));
		}
		catch
		{
			return false;
		}
	}

	private static void ExtractResourceIfMissing(string resName, string destPath)
	{
		if (File.Exists(destPath) && new FileInfo(destPath).Length > 0) return;
		using Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(resName);
		if (s == null) return;
		string tmp = destPath + ".tmp";
		using (FileStream fs = File.Create(tmp)) { s.CopyTo(fs); }
		if (File.Exists(destPath)) File.Delete(destPath);
		File.Move(tmp, destPath);
	}

	internal static void ApplyDarkTitleBar(IntPtr handle)
	{
		try
		{
			int dark = 1;
			DwmSetWindowAttribute(handle, 20, ref dark, sizeof(int)); // DWMWA_USE_IMMERSIVE_DARK_MODE
			int captionBgr = 0x00170E0B; // #0B0E17 in COLORREF (0x00BBGGRR)
			DwmSetWindowAttribute(handle, 35, ref captionBgr, sizeof(int)); // DWMWA_CAPTION_COLOR
		}
		catch { }
	}

	internal static Icon LoadTrayIcon()
	{
		try
		{
			using Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("DreamSkin.app.ico");
			if (s != null) return new Icon(s);
		}
		catch { }
		return SystemIcons.Application;
	}

	internal static void OpenFallbackBrowserWindow(string url)
	{
		string browser = FindAppModeBrowser();
		if (!string.IsNullOrEmpty(browser))
		{
			try
			{
				Process.Start(new ProcessStartInfo
				{
					FileName = browser,
					Arguments = "--app=\"" + url + "\" --window-size=1220,820",
					UseShellExecute = false,
				});
				return;
			}
			catch { }
		}
		try
		{
			Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
		}
		catch { }
	}

	private static string FindAppModeBrowser()
	{
		string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
		string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
		string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
		string[] candidates =
		{
			Path.Combine(pf, "Google", "Chrome", "Application", "chrome.exe"),
			Path.Combine(local, "Google", "Chrome", "Application", "chrome.exe"),
			Path.Combine(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
			Path.Combine(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
		};
		foreach (string p in candidates)
		{
			if (!string.IsNullOrEmpty(p) && File.Exists(p)) return p;
		}
		return null;
	}
}

// Smooth 60fps double-buffered Obsidian Prism breathing splash overlay (instant feedback on launch!)
internal sealed class PrismSplashCanvas : Panel
{
	private readonly System.Windows.Forms.Timer animTimer;
	private readonly Stopwatch clock = Stopwatch.StartNew();
	private readonly Bitmap logoBmp;
	private string statusText = "正在唤醒棱镜光学引擎…";
	private double displayProgress = 0.08;
	private double targetProgress = 0.22;

	public PrismSplashCanvas(Icon appIcon)
	{
		Dock = DockStyle.Fill;
		DoubleBuffered = true;
		BackColor = Color.FromArgb(11, 14, 23);
		try { logoBmp = appIcon != null ? appIcon.ToBitmap() : null; } catch { logoBmp = null; }

		animTimer = new System.Windows.Forms.Timer { Interval = 16 }; // ~60fps
		animTimer.Tick += (_, _) =>
		{
			displayProgress += (targetProgress - displayProgress) * 0.085;
			Invalidate();
		};
		animTimer.Start();
	}

	public void UpdateStatus(string text, int progressPct)
	{
		if (IsDisposed) return;
		if (InvokeRequired)
		{
			try { BeginInvoke((Action)(() => UpdateStatus(text, progressPct))); } catch { }
			return;
		}
		if (!string.IsNullOrWhiteSpace(text)) statusText = text;
		targetProgress = Math.Max(targetProgress, Math.Min(1.0, progressPct / 100.0));
	}

	protected override void OnPaint(PaintEventArgs e)
	{
		base.OnPaint(e);
		Graphics g = e.Graphics;
		g.SmoothingMode = SmoothingMode.AntiAlias;
		g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

		int w = ClientSize.Width;
		int h = ClientSize.Height;
		float cx = w * 0.5f;
		float cy = h * 0.44f;
		double t = clock.Elapsed.TotalSeconds;

		// Deep cosmic radial aura
		using (var bgBrush = new LinearGradientBrush(new Rectangle(0, 0, Math.Max(1, w), Math.Max(1, h)),
			Color.FromArgb(10, 13, 22), Color.FromArgb(14, 18, 34), 45f))
		{
			g.FillRectangle(bgBrush, 0, 0, w, h);
		}

		// Soft breathing glow behind prism
		float glowR = 135f + (float)(Math.Sin(t * 2.1) * 14.0);
		using (var path = new GraphicsPath())
		{
			path.AddEllipse(cx - glowR, cy - glowR, glowR * 2, glowR * 2);
			using var pgb = new PathGradientBrush(path)
			{
				CenterColor = Color.FromArgb(62, 104, 164, 255),
				SurroundColors = new[] { Color.FromArgb(0, 11, 14, 23) },
			};
			g.FillPath(pgb, path);
		}

		// Rotating dual prismatic orbital rings
		float ring1R = 58f;
		float a1 = (float)((t * 145.0) % 360.0);
		using (var pen1 = new Pen(Color.FromArgb(210, 92, 225, 230), 2.5f) { StartCap = LineCap.Round, EndCap = LineCap.Round })
		{
			g.DrawArc(pen1, cx - ring1R, cy - ring1R, ring1R * 2, ring1R * 2, a1, 135f);
		}
		float ring2R = 48f;
		float a2 = (float)((360.0 - (t * 105.0) % 360.0));
		using (var pen2 = new Pen(Color.FromArgb(195, 167, 139, 250), 2.2f) { StartCap = LineCap.Round, EndCap = LineCap.Round })
		{
			g.DrawArc(pen2, cx - ring2R, cy - ring2R, ring2R * 2, ring2R * 2, a2, 110f);
		}

		// Floating prism icon at center
		float bob = (float)(Math.Sin(t * 2.6) * 3.5);
		if (logoBmp != null)
		{
			g.InterpolationMode = InterpolationMode.HighQualityBicubic;
			g.DrawImage(logoBmp, cx - 32f, cy - 32f + bob, 64f, 64f);
		}

		// Minimalist title & live step hint
		using var titleFont = new Font("Microsoft YaHei UI", 18f, FontStyle.Bold);
		using var subFont = new Font("Microsoft YaHei UI", 10.5f, FontStyle.Regular);
		using var footFont = new Font("Microsoft YaHei UI", 9f, FontStyle.Regular);
		using var titleBrush = new SolidBrush(Color.FromArgb(244, 247, 255));
		using var subBrush = new SolidBrush(Color.FromArgb(182, 200, 230));
		using var footBrush = new SolidBrush(Color.FromArgb(110, 128, 160));

		var sf = new StringFormat { Alignment = StringAlignment.Center };
		g.DrawString(StudioTrayApp.AppTitle, titleFont, titleBrush, cx, cy + 78f, sf);
		g.DrawString(statusText, subFont, subBrush, cx, cy + 114f, sf);

		// Sleek prismatic progress track
		float barW = 240f;
		float barH = 5f;
		float barX = cx - barW * 0.5f;
		float barY = cy + 148f;
		using (var trackBrush = new SolidBrush(Color.FromArgb(32, 255, 255, 255)))
		{
			g.FillRectangle(trackBrush, barX, barY, barW, barH);
		}
		float fillW = Math.Max(18f, (float)(barW * Math.Min(1.0, Math.Max(0.06, displayProgress))));
		using (var fillBrush = new LinearGradientBrush(
			new RectangleF(barX, barY, barW, barH),
			Color.FromArgb(92, 225, 230), Color.FromArgb(167, 139, 250), 0f))
		{
			g.FillRectangle(fillBrush, barX, barY, fillW, barH);
		}

		g.DrawString("光影落入界面 · 克制成就通透  ·  by lemon", footFont, footBrush, cx, cy + 168f, sf);
	}

	protected override void Dispose(bool disposing)
	{
		if (disposing)
		{
			try { animTimer.Stop(); animTimer.Dispose(); } catch { }
			try { logoBmp?.Dispose(); } catch { }
		}
		base.Dispose(disposing);
	}
}

internal sealed class StudioNativeWindow : Form
{
	private readonly string dataRoot;
	private readonly string userDataFolder;
	private readonly WebView2 webView;
	private readonly PrismSplashCanvas splash;
	private Process ownedDaemon = null;
	private string studioUrl = "";
	public bool AllowRealClose { get; set; }

	public StudioNativeWindow(string dataRootPath, Icon appIcon)
	{
		dataRoot = dataRootPath;
		userDataFolder = Path.Combine(dataRoot, "v4", "webview2-profile");

		Text = "梦境换肤 Prism";
		Icon = appIcon;
		StartPosition = FormStartPosition.CenterScreen;
		MinimumSize = new Size(920, 620);
		ClientSize = new Size(1240, 820);
		BackColor = Color.FromArgb(11, 14, 23);

		webView = new WebView2
		{
			Dock = DockStyle.Fill,
			DefaultBackgroundColor = Color.FromArgb(255, 11, 14, 23),
			Visible = false,
		};
		splash = new PrismSplashCanvas(appIcon);

		Controls.Add(webView);
		Controls.Add(splash);
		splash.BringToFront();

		HandleCreated += (_, _) => StudioTrayApp.ApplyDarkTitleBar(Handle);
		Shown += async (_, _) => await BootstrapParallelAsync();
	}

	public void KillOwnedDaemon()
	{
		StudioTrayApp.KillProcessTree(ownedDaemon);
		StudioTrayApp.TryKillReusedDaemonFromLock();
	}

	private async Task BootstrapParallelAsync()
	{
		Task<StudioTrayApp.DaemonBootResult> daemonTask = null;
		try
		{
			Directory.CreateDirectory(userDataFolder);

			// Run daemon startup & WebView2 environment creation IN PARALLEL while user sees smooth 60fps Prism splash!
			daemonTask = Task.Run(() =>
				StudioTrayApp.StartDaemonSync(dataRoot, (msg, pct) => splash.UpdateStatus(msg, pct)));

			Task<CoreWebView2Environment> envTask = CoreWebView2Environment.CreateAsync(null, userDataFolder);

			var env = await envTask;
			await webView.EnsureCoreWebView2Async(env);
			var core = webView.CoreWebView2;
			if (core != null)
			{
				core.Settings.AreDefaultContextMenusEnabled = false;
				core.Settings.AreDevToolsEnabled = false;
				core.Settings.IsStatusBarEnabled = false;
				core.Settings.IsZoomControlEnabled = false;
				core.Settings.AreBrowserAcceleratorKeysEnabled = false;
				core.NewWindowRequested += (_, args) =>
				{
					args.Handled = true;
					try
					{
						if (!string.IsNullOrEmpty(args.Uri))
						{
							Process.Start(new ProcessStartInfo { FileName = args.Uri, UseShellExecute = true });
						}
					}
					catch { }
				};
				core.NavigationCompleted += (_, _) =>
				{
					splash.UpdateStatus("即将进入工作台…", 100);
					var revealTimer = new System.Windows.Forms.Timer { Interval = 180 };
					revealTimer.Tick += (_, _) =>
					{
						revealTimer.Stop();
						revealTimer.Dispose();
						if (!IsDisposed)
						{
							webView.Visible = true;
							webView.BringToFront();
							splash.Visible = false;
						}
					};
					revealTimer.Start();
				};
			}

			StudioTrayApp.DaemonBootResult boot = await daemonTask;
			if (!string.IsNullOrEmpty(boot.Error) || string.IsNullOrEmpty(boot.Url))
			{
				MessageBox.Show(string.IsNullOrEmpty(boot.Error) ? "无法启动梦境换肤后台管家。" : boot.Error, "梦境换肤 Prism", MessageBoxButtons.OK, MessageBoxIcon.Error);
				AllowRealClose = true;
				Close();
				return;
			}

			ownedDaemon = boot.DaemonProcess;
			studioUrl = boot.Url;
			splash.UpdateStatus("正在渲染 16:10 高清实时画境…", 94);
			if (core != null)
			{
				core.Navigate(studioUrl + (studioUrl.Contains("?") ? "&desktop=1" : "?desktop=1"));
			}
		}
		catch (Exception ex)
		{
			StudioTrayApp.DaemonBootResult boot = null;
			if (daemonTask != null)
			{
				try { boot = await daemonTask; } catch { }
			}
			if (boot != null && boot.DaemonProcess != null) ownedDaemon = boot.DaemonProcess;
			string fallbackUrl = studioUrl;
			if (string.IsNullOrEmpty(fallbackUrl) && boot != null) fallbackUrl = boot.Url;
			string message = !string.IsNullOrEmpty(fallbackUrl)
				? "原生窗口引擎异常，已自动切换到默认浏览器打开控制台。\n\n" + ex.Message
				: "原生窗口引擎异常，且后台管家未能正常启动。\n\n" + ex.Message;
			MessageBox.Show(message, StudioTrayApp.AppTitle, MessageBoxButtons.OK, MessageBoxIcon.Warning);
			if (!string.IsNullOrEmpty(fallbackUrl))
			{
				studioUrl = fallbackUrl;
				StudioTrayApp.OpenFallbackBrowserWindow(fallbackUrl);
			}
			Hide();
		}
	}

	public void ReloadStudio()
	{
		try
		{
			if (webView?.CoreWebView2 != null) webView.CoreWebView2.Reload();
		}
		catch { }
	}
}
