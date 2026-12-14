using Application.Exceptions;

namespace WebAPI.Middlewares;

// uygulamanın herhangi bir yerinde fırlayan hatayı tek tip JSON cevaba çevirir
public class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, code) = exception switch
        {
            UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, "Unauthorized"),
            EmailNotConfirmedException => (StatusCodes.Status403Forbidden, "EmailNotConfirmed"),
            ForbiddenException => (StatusCodes.Status403Forbidden, "Forbidden"),
            NotFoundException => (StatusCodes.Status404NotFound, "NotFound"),
            ConflictException => (StatusCodes.Status409Conflict, "Conflict"),
            BusinessRuleException => (StatusCodes.Status422UnprocessableEntity, "BusinessRule"),
            _ => (StatusCodes.Status500InternalServerError, "UnexpectedError")
        };

        var message = exception.Message;

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            // beklenmeyen hatanın ayrıntısı loga yazılır, dışarıya sızdırılmaz
            logger.LogError(exception, "Beklenmeyen hata: {Path}", context.Request.Path);
            message = "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
        }

        context.Response.StatusCode = statusCode;
        await context.Response.WriteAsJsonAsync(new { code, message });
    }
}
