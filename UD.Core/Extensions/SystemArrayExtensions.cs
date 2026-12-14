using MimeDetective;
using MimeDetective.Definitions;
using MimeDetective.Definitions.Licensing;
using System.Security.Cryptography;
using System.Text;
using UD.Core.Helper;
using UD.Core.Managements.Files;
namespace UD.Core.Extensions
{
    public static class SystemArrayExtensions
    {
        /// <summary>Hata mesajları dizisini iç içe geçmiş istisnalara dönüştürür.</summary>
        /// <param name="errors">Hata mesajlarının yer aldığı dizi.</param>
        /// <returns>İç içe geçmiş <see cref="Exception"/> nesnesi.</returns>
        public static Exception ToNestedException(this string[] errors)
        {
            errors = (errors ?? []).Reverse().ToArray();
            Exception ex = null;
            var i = errors.Length - 1;
            while (i >= 0)
            {
                if (ex == null) { ex = new(errors[i]); }
                else { ex = new(errors[i], ex); }
                i--;
            }
            return ex;
        }
        #region byte[]
        /// <summary>
        /// <paramref name="source"/> veri kümesinin <see cref="SHA512"/> veya <see cref="SHA256"/> karmasını hesaplar ve hexadecimal biçiminde bir dize olarak döndürür.
        /// </summary>
        /// <param name="source">Hash değeri hesaplanacak byte dizisi.</param>
        /// <param name="is512"><see langword="true"/> ise <see cref="SHA512"/>, false ise <see cref="SHA256"/> kullanılır.</param>
        /// <returns>Hexadecimal biçiminde hash değeri.</returns>
        public static string ComputeHash(this byte[] source, bool is512)
        {
            source ??= [];
            var hashBytes = is512 ? SHA512.HashData(source) : SHA256.HashData(source);
            var sb = new StringBuilder(hashBytes.Length * 2);
            foreach (var item in hashBytes) { sb.Append(item.ToString("X2")); }
            return sb.ToString();
        }
        /// <summary>İkili verileri base64 biçiminde bir dizeye dönüştürür. <see cref="Converters.ToBinaryFromBase64String(string)"/> işleminin tersidir</summary>
        /// <param name="bytes">Dönüştürülecek byte dizisi.</param>
        /// <param name="mimeType">Mime türü.</param>
        /// <returns>Base64 biçimindeki dize.</returns>
        public static string ToBase64StringFromBinary(this byte[] bytes, string mimeType) => $"data:{mimeType};base64,{Convert.ToBase64String(bytes)}";
        /// <summary>Verilen byte dizisini belirtilen fiziksel yola asenkron olarak yükler.</summary>
        public static async Task FileUploadAsync(this byte[] bytes, string physicallyPath, CancellationToken cancellationToken = default)
        {
            FileHelper.DirectoryCreate(new FileInfo(physicallyPath).DirectoryName);
            using var fs = new FileStream(physicallyPath, FileMode.Append, FileAccess.Write, FileShare.None, 4096, true);
            await fs.WriteAsync(bytes.AsMemory(0, bytes.Length), cancellationToken);
            await fs.FlushAsync(cancellationToken);
            fs.Close();
        }
        private static readonly IContentInspector _inspector = new ContentInspectorBuilder
        {
            Definitions = new CondensedBuilder
            {
                UsageType = UsageType.PersonalNonCommercial
            }.Build()
        }.Build();
        /// <summary><paramref name="content"/> veri kümesinin <paramref name="extension"/> dosya uzantısıyla eşleşip eşleşmediğini doğrular. Eşleşmiyorsa hata mesajı döndürür. </summary>
        /// <param name="content">Doğrulanacak byte dizisi.</param>
        /// <param name="extension">Dosya uzantısı.</param>
        /// <returns>Hata mesajı veya boş string.</returns>
        public static string ValidateFileMimeTypeContent(this byte[] content, string extension)
        {
            ArgumentNullException.ThrowIfNull(content);
            extension = (extension ?? "").TrimStart('.').ToLowerInvariant();
            ArgumentException.ThrowIfNullOrEmpty(extension);
            var inspectionResults = _inspector.Inspect(content);
            var isGenuineFile = inspectionResults.ByFileExtension().Any(x => x.Extension.Equals(extension, StringComparison.OrdinalIgnoreCase));
            return (isGenuineFile ? "" : "Yüklenen belgenin içeriği, dosya uzantısıyla eşleşmiyor. Lütfen geçerli dosyayı yükleyiniz.");
        }
        #endregion
    }
}
