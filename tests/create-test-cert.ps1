param([Parameter(Mandatory=$true)][string]$Directory)
$ErrorActionPreference='Stop'
if (-not (Test-Path -LiteralPath $Directory -PathType Container)) { throw 'Create the disposable test directory first.' }
$rsa=[System.Security.Cryptography.RSA]::Create(2048)
$request=[System.Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=localhost',$rsa,[System.Security.Cryptography.HashAlgorithmName]::SHA256,[System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
$san=[System.Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new();$san.AddDnsName('localhost');$san.AddIpAddress([System.Net.IPAddress]::Loopback);$request.CertificateExtensions.Add($san.Build())
$cert=$request.CreateSelfSigned([DateTimeOffset]::UtcNow.AddMinutes(-5),[DateTimeOffset]::UtcNow.AddHours(1))
try { [System.IO.File]::WriteAllText((Join-Path $Directory 'cert.pem'),$cert.ExportCertificatePem());[System.IO.File]::WriteAllText((Join-Path $Directory 'key.pem'),$rsa.ExportPkcs8PrivateKeyPem()) } finally { $cert.Dispose();$rsa.Dispose() }
