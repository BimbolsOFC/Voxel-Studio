# PowerShell 7. A disposable certificate is never added to a trust store.
$ErrorActionPreference='Stop'
$fixtureDir=Join-Path ([System.IO.Path]::GetTempPath()) ('voxel-phone-test-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $fixtureDir | Out-Null
$rsa=[System.Security.Cryptography.RSA]::Create(2048)
$request=[System.Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=localhost',$rsa,[System.Security.Cryptography.HashAlgorithmName]::SHA256,[System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
$san=[System.Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new(); $san.AddDnsName('localhost'); $san.AddIpAddress([System.Net.IPAddress]::Loopback); $request.CertificateExtensions.Add($san.Build())
$cert=$request.CreateSelfSigned([DateTimeOffset]::UtcNow.AddMinutes(-5),[DateTimeOffset]::UtcNow.AddDays(1))
$certFile=Join-Path $fixtureDir 'cert.pem'; $keyFile=Join-Path $fixtureDir 'key.pem'
try {
 [System.IO.File]::WriteAllText($certFile,$cert.ExportCertificatePem()); [System.IO.File]::WriteAllText($keyFile,$rsa.ExportPkcs8PrivateKeyPem())
 node (Join-Path $PSScriptRoot 'phone-browser-server.mjs') $certFile $keyFile
} finally {
 $cert.Dispose(); $rsa.Dispose()
 # Only known files created above are removed; no recursive filesystem operation.
 Remove-Item -LiteralPath $certFile,$keyFile -ErrorAction SilentlyContinue
 Remove-Item -LiteralPath $fixtureDir -ErrorAction SilentlyContinue
}
