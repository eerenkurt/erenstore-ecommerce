using System.Net;

namespace Application.Common;

public static class EmailTemplates
{
    public static string Verification(string firstName, string code) => Layout(firstName, $"""
        <p>ErenStore hesabınızı doğrulamak için aşağıdaki kodu girin. Kod 15 dakika geçerlidir.</p>
        <p style="font-size:28px;font-weight:700;letter-spacing:6px;color:#2b4a8d;">{code}</p>
        """);

    public static string PasswordReset(string firstName, string link) => Layout(firstName, $"""
        <p>Şifrenizi yenilemek için aşağıdaki bağlantıyı açın. Bağlantı 1 saat geçerlidir.</p>
        <p><a href="{WebUtility.HtmlEncode(link)}" style="display:inline-block;padding:12px 24px;background:#2b4a8d;color:#ffffff;text-decoration:none;border-radius:8px;">Şifremi Yenile</a></p>
        """);

    private static string Layout(string firstName, string content) => $"""
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px;color:#0f172a;line-height:1.6;">
          <p style="font-size:20px;font-weight:700;">Eren<span style="color:#2b4a8d;">Store</span></p>
          <p>Merhaba {WebUtility.HtmlEncode(firstName)},</p>
          {content}
          <p style="font-size:12px;color:#64748b;">Bu işlemi siz yapmadıysanız bu e-postayı yok sayabilirsiniz.</p>
        </div>
        """;
}
