using System.Net;
using System.Net.Mail;
using Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

public class SmtpEmailService(
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<SmtpEmailService> logger) : IEmailService
{
    public async Task SendAsync(string to, string subject, string htmlBody)
    {
        var settings = configuration.GetSection("SmtpSettings");
        var host = settings["Host"];

        if (string.IsNullOrEmpty(host))
        {
            // SMTP ayarlanmadan da proje denenebilsin: geliştirmede e-posta konsola yazılır
            if (environment.IsDevelopment())
                logger.LogInformation("[E-posta] Kime: {To} | Konu: {Subject}\n{Body}", to, subject, htmlBody);
            else
                logger.LogWarning("SMTP ayarı yok, e-posta gönderilemedi: {Subject}", subject);
            return;
        }

        try
        {
            using var client = new SmtpClient(host, settings.GetValue("Port", 587));
            client.EnableSsl = settings.GetValue("EnableSsl", true);
            client.Credentials = new NetworkCredential(settings["Username"], settings["Password"]);

            var from = settings["FromEmail"];
            using var message = new MailMessage(
                new MailAddress(string.IsNullOrEmpty(from) ? settings["Username"]! : from, "ErenStore"),
                new MailAddress(to));
            message.Subject = subject;
            message.Body = htmlBody;
            message.IsBodyHtml = true;

            await client.SendMailAsync(message);
        }
        catch (SmtpException ex)
        {
            // e-posta gitmese de kayıt tamamlanır; kullanıcı kodu tekrar isteyebilir
            logger.LogError(ex, "E-posta gönderilemedi: {Subject}", subject);
        }
    }
}
