namespace Application.Exceptions;

// 404: aranan kayıt yok
public class NotFoundException(string message) : Exception(message);

// 422: istek doğru ama iş kuralına uymuyor (stok yetersiz, e-posta kayıtlı vb.)
public class BusinessRuleException(string message) : Exception(message);

// 403: giriş yapılmış ama bu işlem için yetki yok
public class ForbiddenException(string message) : Exception(message);

// 409: kayıt biz işlerken başka bir istek tarafından değiştirilmiş
public class ConflictException(string message) : Exception(message);

// 403 + hata kodu: frontend bu koda bakıp doğrulama ekranını açar
public class EmailNotConfirmedException(string message) : Exception(message);
