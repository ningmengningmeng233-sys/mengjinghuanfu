param(
    [int]$ParentPid = 0
)

$ErrorActionPreference = 'Stop'

# Single-instance named Mutex (Local\DreamSkinDesktopPet)
$createdNew = $false
$mutex = [System.Threading.Mutex]::new($true, 'Local\DreamSkinDesktopPet', [ref]$createdNew)
if (-not $createdNew) {
    try { $mutex.Dispose() } catch { }
    exit 0
}

try {
    Add-Type -AssemblyName PresentationFramework, System.Windows.Forms, System.Drawing

    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public static class DreamSkinPetNative {
    public const int GWL_EXSTYLE = -20;
    public const long WS_EX_TOPMOST = 0x00000008L;
    public const long WS_EX_TOOLWINDOW = 0x00000080L;
    public const long WS_EX_NOACTIVATE = 0x08000000L;

    [DllImport("user32.dll", EntryPoint="GetWindowLongPtrW")]
    private static extern IntPtr GetWindowLongPtr64(IntPtr hWnd, int nIndex);
    [DllImport("user32.dll", EntryPoint="GetWindowLongW")]
    private static extern int GetWindowLong32(IntPtr hWnd, int nIndex);
    [DllImport("user32.dll", EntryPoint="SetWindowLongPtrW")]
    private static extern IntPtr SetWindowLongPtr64(IntPtr hWnd, int nIndex, IntPtr dwNewLong);
    [DllImport("user32.dll", EntryPoint="SetWindowLongW")]
    private static extern int SetWindowLong32(IntPtr hWnd, int nIndex, int dwNewLong);

    public static void ApplyNoActivateStyle(IntPtr hWnd) {
        if (hWnd == IntPtr.Zero) return;
        if (IntPtr.Size == 8) {
            long cur = GetWindowLongPtr64(hWnd, GWL_EXSTYLE).ToInt64();
            long next = cur | WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW | WS_EX_TOPMOST;
            SetWindowLongPtr64(hWnd, GWL_EXSTYLE, new IntPtr(next));
        } else {
            int cur = GetWindowLong32(hWnd, GWL_EXSTYLE);
            int next = cur | unchecked((int)WS_EX_NOACTIVATE) | unchecked((int)WS_EX_TOOLWINDOW) | unchecked((int)WS_EX_TOPMOST);
            SetWindowLong32(hWnd, GWL_EXSTYLE, next);
        }
    }
}
'@

    $utf8 = [Text.UTF8Encoding]::new($false)
    $reader = [IO.StreamReader]::new([Console]::OpenStandardInput(), $utf8)
    $writer = [IO.StreamWriter]::new([Console]::OpenStandardOutput(), $utf8)
    $writer.AutoFlush = $true

    function Send-PetAction($data) {
        try {
            $writer.WriteLine((ConvertTo-Json -InputObject $data -Compress))
        } catch {
            if ($win -and $win.IsVisible) { $win.Close() }
        }
    }

    $light = $true
    try {
        $light = [int](Get-ItemPropertyValue -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name AppsUseLightTheme) -ne 0
    } catch { }

    $theme = if ($light) {
        @{ SURFACE='#FFFFFF'; TEXT='#18181B'; SUB='#71717A'; LINE='#1A000000'; FIELD='#EEF2FF'; SHADOW='0.16' }
    } else {
        @{ SURFACE='#1E2029'; TEXT='#F4F4F6'; SUB='#A1A1AA'; LINE='#26FFFFFF'; FIELD='#272A36'; SHADOW='0.45' }
    }

    $xamlTemplate = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="DreamSkin Prism Desktop Pet" WindowStyle="None" ResizeMode="NoResize"
        SizeToContent="WidthAndHeight" AllowsTransparency="True" Background="Transparent"
        Topmost="True" ShowInTaskbar="False" ShowActivated="False" Focusable="False"
        FontFamily="Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI" TextOptions.TextFormattingMode="Display">
  <Window.Resources>
    <DropShadowEffect x:Key="Lift" BlurRadius="20" ShadowDepth="4" Direction="270" Opacity="@@SHADOW@@" Color="#000000"/>
  </Window.Resources>
  <StackPanel Margin="18,14,18,18">
    <Border Name="Bubble" Background="@@SURFACE@@" CornerRadius="18" Padding="14,8,16,9" MaxWidth="250"
            HorizontalAlignment="Center" Margin="0,0,0,8" BorderBrush="@@LINE@@" BorderThickness="1"
            Effect="{StaticResource Lift}">
      <StackPanel>
        <TextBlock Name="Title" Foreground="@@TEXT@@" FontSize="13" FontWeight="SemiBold" TextTrimming="CharacterEllipsis"/>
        <StackPanel Orientation="Horizontal" Margin="0,3,0,0">
          <Ellipse Name="StatusDot" Width="8" Height="8" Margin="0,1,6,0" VerticalAlignment="Center"/>
          <TextBlock Name="Status" Foreground="@@SUB@@" FontSize="12" TextTrimming="CharacterEllipsis"/>
        </StackPanel>
      </StackPanel>
    </Border>
    <Border Name="Face" Width="82" Height="82" HorizontalAlignment="Center" Background="Transparent" Cursor="Hand">
      <Border.ContextMenu>
        <ContextMenu Name="PetMenu">
          <MenuItem Name="MenuHide"/>
        </ContextMenu>
      </Border.ContextMenu>
      <Grid>
        <Border Name="BadgeBg" Background="@@FIELD@@" CornerRadius="24" Margin="6" BorderBrush="@@LINE@@" BorderThickness="1" Effect="{StaticResource Lift}">
          <Canvas Width="64" Height="64" HorizontalAlignment="Center" VerticalAlignment="Center">
            <Polygon Points="16,22 22,8 28,20" Fill="#3B82F6"/>
            <Polygon Points="48,22 42,8 36,20" Fill="#6366F1"/>
            <Rectangle Canvas.Left="16" Canvas.Top="18" Width="32" Height="26" RadiusX="8" RadiusY="8" Fill="#0F172A" Stroke="#60A5FA" StrokeThickness="2"/>
            <Ellipse Name="EyeLeft" Canvas.Left="23" Canvas.Top="26" Width="5" Height="6" Fill="#38BDF8"/>
            <Ellipse Name="EyeRight" Canvas.Left="36" Canvas.Top="26" Width="5" Height="6" Fill="#38BDF8"/>
            <Polygon Points="28,36 36,36 32,42" Fill="#38BDF8"/>
          </Canvas>
        </Border>
        <Image Name="CustomSprite" Stretch="Uniform" Visibility="Collapsed" RenderOptions.BitmapScalingMode="HighQuality"/>
      </Grid>
    </Border>
  </StackPanel>
</Window>
'@

    $xamlText = $xamlTemplate
    foreach ($key in $theme.Keys) { $xamlText = $xamlText.Replace('@@' + $key + '@@', $theme[$key]) }
    [xml]$xaml = $xamlText
    $win = [System.Windows.Markup.XamlReader]::Load([System.Xml.XmlNodeReader]::new($xaml))

    $bubble = $win.FindName('Bubble')
    $title = $win.FindName('Title')
    $status = $win.FindName('Status')
    $statusDot = $win.FindName('StatusDot')
    $face = $win.FindName('Face')
    $badgeBg = $win.FindName('BadgeBg')
    $customSprite = $win.FindName('CustomSprite')
    $eyeLeft = $win.FindName('EyeLeft')
    $eyeRight = $win.FindName('EyeRight')
    $menuHide = $win.FindName('MenuHide')

    $win.Add_SourceInitialized({
        $hwnd = [System.Windows.Interop.WindowInteropHelper]::new($win).Handle
        [DreamSkinPetNative]::ApplyNoActivateStyle($hwnd)
    })

    $strings = @{
        'zh-CN' = @{ idle='空闲待机'; queued='排队等待'; running='正在工作'; thinking='正在思考'; streaming='正在生成'; waiting='等待响应'; completed='已完成'; failed='出错了'; interrupted='已中断'; hide='隐藏桌面桌宠'; current='梦境换肤桌面宠' }
        'zh-TW' = @{ idle='閒置待機'; queued='排隊等待'; running='正在工作'; thinking='正在思考'; streaming='正在生成'; waiting='等待回應'; completed='已完成'; failed='出錯了'; interrupted='已中斷'; hide='隱藏桌面桌寵'; current='夢境換膚桌面寵' }
        en = @{ idle='Idle'; queued='Queued'; running='Working'; thinking='Thinking'; streaming='Generating'; waiting='Waiting'; completed='Completed'; failed='Failed'; interrupted='Interrupted'; hide='Hide Desktop Pet'; current='DreamSkin Desktop Pet' }
    }

    $script:view = @{ state='idle'; title=''; language='zh-CN'; customImagePath='' }
    $script:parentClosed = $false
    $script:dragStart = $null
    $brush = { param($hex) [System.Windows.Media.BrushConverter]::new().ConvertFromString($hex) }

    function Refresh-Pet {
        $lang = if ($script:view.language -and $strings.ContainsKey($script:view.language)) { $script:view.language } else { 'zh-CN' }
        $dict = $strings[$lang]
        $st = if ($script:view.state) { [string]$script:view.state } else { 'idle' }
        $status.Text = if ($dict.ContainsKey($st)) { $dict[$st] } else { $st }
        $title.Text = if ($script:view.title) { [string]$script:view.title } else { $dict.current }
        $dotColor = switch ($st) {
            'running' { '#3B82F6' }
            'streaming' { '#3B82F6' }
            'queued' { '#F59E0B' }
            'thinking' { '#F59E0B' }
            'waiting' { '#F59E0B' }
            'completed' { '#22C55E' }
            'failed' { '#EF4444' }
            'interrupted' { '#EF4444' }
            default { '#94A3B8' }
        }
        $statusDot.Fill = & $brush $dotColor
        $eyeLeft.Fill = & $brush $dotColor
        $eyeRight.Fill = & $brush $dotColor
        $menuHide.Header = $dict.hide
        $bubble.Visibility = if ($st -in 'idle', 'unknown') { 'Collapsed' } else { 'Visible' }

        $imgPath = [string]$script:view.customImagePath
        if ($imgPath -and (Test-Path -LiteralPath $imgPath)) {
            try {
                $bmp = [System.Windows.Media.Imaging.BitmapImage]::new()
                $bmp.BeginInit()
                $bmp.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
                $bmp.UriSource = [Uri]::new($imgPath)
                $bmp.EndInit()
                $bmp.Freeze()
                $customSprite.Source = $bmp
                $customSprite.Visibility = 'Visible'
                $badgeBg.Visibility = 'Collapsed'
            } catch {
                $customSprite.Visibility = 'Collapsed'
                $badgeBg.Visibility = 'Visible'
            }
        } else {
            $customSprite.Visibility = 'Collapsed'
            $badgeBg.Visibility = 'Visible'
        }
    }

    $face.Add_MouseLeftButtonDown({
        param($sender, $e)
        $script:dragStart = $e.GetPosition($face)
        $null = $face.CaptureMouse()
    })
    $face.Add_MouseMove({
        param($sender, $e)
        if ($null -eq $script:dragStart -or $e.LeftButton -ne 'Pressed') { return }
        $pt = $e.GetPosition($face)
        if ([Math]::Abs($pt.X - $script:dragStart.X) -lt 4 -and [Math]::Abs($pt.Y - $script:dragStart.Y) -lt 4) { return }
        $script:dragStart = $null
        $face.ReleaseMouseCapture()
        try { $win.DragMove() } catch { }
    })
    $face.Add_MouseLeftButtonUp({
        if ($null -eq $script:dragStart) { return }
        $script:dragStart = $null
        $face.ReleaseMouseCapture()
        Send-PetAction @{ action='open' }
    })
    $face.Add_LostMouseCapture({ $script:dragStart = $null })
    $menuHide.Add_Click({ $win.Close() })

    # 1.5s Watchdog checking ParentPid (prevents orphan windows if studio-daemon dies/is killed)
    $watchdogTimer = [System.Windows.Threading.DispatcherTimer]::new()
    $watchdogTimer.Interval = [TimeSpan]::FromMilliseconds(1500)
    $watchdogTimer.Add_Tick({
        if ($ParentPid -gt 0) {
            try {
                $p = [System.Diagnostics.Process]::GetProcessById($ParentPid)
                if ($null -eq $p -or $p.HasExited) {
                    $script:parentClosed = $true
                    $win.Close()
                }
            } catch {
                $script:parentClosed = $true
                $win.Close()
            }
        }
    })

    # Async stdin pipe reader
    $script:nextLine = $reader.ReadLineAsync()
    $pipeTimer = [System.Windows.Threading.DispatcherTimer]::new()
    $pipeTimer.Interval = [TimeSpan]::FromMilliseconds(150)
    $pipeTimer.Add_Tick({
        if (-not $script:nextLine.IsCompleted) { return }
        try { $line = $script:nextLine.GetAwaiter().GetResult() } catch { $line = $null }
        if ($null -eq $line) {
            $script:parentClosed = $true
            $win.Close()
            return
        }
        $script:nextLine = $reader.ReadLineAsync()
        try {
            $data = ConvertFrom-Json -InputObject $line
            if ($data.state) { $script:view.state = [string]$data.state }
            if ($null -ne $data.title) { $script:view.title = [string]$data.title }
            if ($data.language) { $script:view.language = [string]$data.language }
            if ($null -ne $data.customImagePath) { $script:view.customImagePath = [string]$data.customImagePath }
            Refresh-Pet
        } catch { }
    })

    $win.Add_Closed({
        $watchdogTimer.Stop()
        $pipeTimer.Stop()
        if (-not $script:parentClosed) { Send-PetAction @{ action='hide' } }
        [System.Windows.Threading.Dispatcher]::CurrentDispatcher.BeginInvokeShutdown('Background')
    })

    $work = [System.Windows.SystemParameters]::WorkArea
    $win.Left = [Math]::Max($work.Left, $work.Right - 300)
    $win.Top = [Math]::Max($work.Top, $work.Bottom - 220)
    Refresh-Pet
    $watchdogTimer.Start()
    $pipeTimer.Start()
    $win.Show()
    [System.Windows.Threading.Dispatcher]::Run()
} finally {
    try { $mutex.ReleaseMutex() } catch { }
    try { $mutex.Dispose() } catch { }
}
