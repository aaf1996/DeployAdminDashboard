ns('Mitosiz.Site.Login.PageLogin')
Mitosiz.Site.Login.PageLogin.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Control.btnLogin().click(base.Event.btnLoginClick);
        // Permite iniciar sesión presionando Enter en cualquiera de los campos
        base.Control.txtUserId().add(base.Control.txtPassword()).on('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                base.Event.btnLoginClick();
            }
        });
    };
    base.Parameters = {
        isSubmitting: false,
        btnLoginText: null
    };
    base.Control = {
        txtUserId: function () { return $('#txtUserId'); },
        txtPassword: function () { return $('#txtPassword'); },
        btnLogin: function () { return $('#btnLogin'); }
    };
    base.Event = {
        btnLoginClick: function () {
            // Evita envíos duplicados: el componente Ajax cancela la petición en curso si se vuelve a enviar,
            // por lo que hacer clic varias veces reiniciaba la validación y el login parecía más lento.
            if (base.Parameters.isSubmitting) {
                return;
            }
            var userId = $.trim(base.Control.txtUserId().val());
            var password = base.Control.txtPassword().val();
            if (userId === '' || password === '') {
                Swal.fire("Oops...", "Ingrese su usuario y contraseña.", "warning");
                return;
            }
            base.Function.SetLoading(true);
            base.Ajax.AjaxValidateLogin.data = {
                UserId: userId,
                Password: password
            };
            base.Ajax.AjaxValidateLogin.submit();
        },
        AjaxValidateLoginSuccess: function (data) {
            if (data && data.isSuccess) {
                // Se mantiene el botón deshabilitado mientras carga la siguiente página
                window.location.href = Mitosiz.Site.Login.Actions.RedirectIndexAdmin;
                return;
            }
            base.Function.SetLoading(false);
            Swal.fire("Oops...", (data && data.message) || "No se pudo iniciar sesión. Inténtelo nuevamente.", "error");
        },
        AjaxValidateLoginError: function () {
            base.Function.SetLoading(false);
            Swal.fire("Oops...", "No se pudo conectar con el servidor. Inténtelo nuevamente.", "error");
        }
    };
    base.Ajax = {
        AjaxValidateLogin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Login.Actions.ValidateLogin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxValidateLoginSuccess,
            onError: base.Event.AjaxValidateLoginError
        })
    };
    base.Function = {
        SetLoading: function (isLoading) {
            var btn = base.Control.btnLogin();
            base.Parameters.isSubmitting = isLoading;
            if (base.Parameters.btnLoginText === null) {
                base.Parameters.btnLoginText = btn.html();
            }
            btn.prop('disabled', isLoading);
            btn.html(isLoading
                ? '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Validando...'
                : base.Parameters.btnLoginText);
        }
    };
}
