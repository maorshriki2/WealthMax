param(
  [string]$OutDir = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($OutDir)) {
  $OutDir = Join-Path $PSScriptRoot "..\\frontend\\public\\icons"
}
$OutDir = [System.IO.Path]::GetFullPath($OutDir)

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Add-Type -AssemblyName System.Drawing

function New-IconPng {
  param(
    [int]$Size,
    [string]$OutPath,
    [bool]$Maskable = $false
  )

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $bg = [System.Drawing.ColorTranslator]::FromHtml("#0B1220")
  $accent = [System.Drawing.ColorTranslator]::FromHtml("#2F6BFF")
  $white = [System.Drawing.Color]::FromArgb(240, 255, 255, 255)

  $g.Clear($bg)

  if ($Maskable) {
    # Add safe-zone padding for maskable icons
    $pad = [int]([Math]::Round($Size * 0.12))
    $pad2 = $pad * 2
    $rect = New-Object System.Drawing.Rectangle($pad, $pad, ($Size - $pad2), ($Size - $pad2))
  } else {
    $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
  }

  $radius = [int]([Math]::Round($rect.Width * 0.22))
  $shapePath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $x = $rect.X; $y = $rect.Y; $w = $rect.Width; $h = $rect.Height
  $d = 2*$radius
  $shapePath.AddArc($x, $y, $d, $d, 180, 90)
  $shapePath.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $shapePath.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $shapePath.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $shapePath.CloseFigure()

  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $accent, $bg, 45)
  $g.FillPath($brush, $shapePath)

  # Simple "WM" monogram
  $fontSize = [float]([Math]::Round($Size * 0.26))
  $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center

  $textBrush = New-Object System.Drawing.SolidBrush($white)
  $g.DrawString("WM", $font, $textBrush, (New-Object System.Drawing.RectangleF($rect.X, $rect.Y, $rect.Width, $rect.Height)), $format)

  $bmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

  $g.Dispose()
  $bmp.Dispose()
}

New-IconPng -Size 192 -OutPath (Join-Path $OutDir "icon-192.png") -Maskable:$false
New-IconPng -Size 192 -OutPath (Join-Path $OutDir "icon-192-maskable.png") -Maskable:$true
New-IconPng -Size 512 -OutPath (Join-Path $OutDir "icon-512.png") -Maskable:$false
New-IconPng -Size 512 -OutPath (Join-Path $OutDir "icon-512-maskable.png") -Maskable:$true

Write-Host "Wrote icons to $OutDir"

