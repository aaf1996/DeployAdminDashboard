ns('Mitosiz.Site.Agencie.Index')
Mitosiz.Site.Agencie.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.clsPaginationClick();
        base.Function.clsUpdateDataClick();
        base.Function.clsDeleteDataClick();
        base.Control.btnCreateAgencie().click(base.Event.btnCreateAgencieClick);
        base.Control.btnSaveModal().click(base.Event.btnSaveModalClick);
        base.Control.txtDescription().on('input', function () { base.Function.SetDescriptionError(null); });
        base.Control.txtDescription().on('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                base.Event.btnSaveModalClick();
            }
        });
        base.Control.modalAgencie().on('shown.bs.modal', function () { base.Control.txtDescription().trigger('focus'); });
        base.Function.GetAgencieForAdmin();
    };
    base.Parameters = {
        currentPage: 1,
        totalPages: 1,
        sizePagination: 10,
        agencieId: 0,          // 0 = registrar, > 0 = actualizar
        isSaving: false,
        descriptionMaxLength: 100
    };
    base.Control = {
        divPagination: function () { return $('#pagination'); },
        tbodyTable: function () { return $('#tbodyTable'); },
        btnCreateAgencie: function () { return $('#btnCreateAgencie'); },
        modalAgencie: function () { return $('#modalAgencie'); },
        titleModal: function () { return $('#titleModal'); },
        txtDescription: function () { return $('#txtDescription'); },
        txtDescriptionError: function () { return $('#txtDescriptionError'); },
        chkActive: function () { return $('#chkActive'); },
        btnSaveModal: function () { return $('#btnSaveModal'); }
    };
    base.Event = {
        AjaxGetAgencieForAdminSuccess: function (data) {
            if (data && data.isSuccess && data.data) {
                var listData = data.data.agencieForAdmin || [];
                base.Parameters.totalPages = data.data.totalPages || 0;
                // Si se eliminó el último registro de la última página, se retrocede una página
                if (listData.length === 0 && base.Parameters.currentPage > 1) {
                    base.Parameters.currentPage--;
                    base.Function.GetAgencieForAdmin();
                    return;
                }
                base.Function.FillData(listData);
            } else {
                base.Function.ShowTableMessage((data && data.message) || 'No se pudieron cargar las agencias.', true);
            }
        },
        AjaxGetAgencieForAdminError: function () {
            base.Function.ShowTableMessage('No se pudo conectar con el servidor para cargar las agencias.', true);
        },
        AjaxDetailAgencieForAdminSuccess: function (data) {
            if (data && data.isSuccess && data.data) {
                base.Function.OpenModal('Actualizar Agencia', 'Actualizar', data.data.description, data.data.active);
            } else {
                Swal.fire("Oops...", (data && data.message) || "No se pudo obtener la información de la agencia.", "error");
            }
        },
        AjaxSaveSuccess: function (data) {
            var isUpdate = base.Parameters.agencieId > 0;
            base.Function.SetSaving(false);
            if (data && data.isSuccess) {
                base.Control.modalAgencie().modal('hide');
                Swal.fire("Excelente !!", isUpdate ? "Agencia actualizada !!" : "Agencia registrada !!", "success");
                if (!isUpdate) {
                    base.Parameters.currentPage = 1;
                }
                base.Function.GetAgencieForAdmin();
            } else {
                Swal.fire("Oops...", (data && data.message) || "Ocurrió un error, por favor inténtelo nuevamente.", "error");
            }
        },
        AjaxDeleteAgencieForAdminSuccess: function (data) {
            if (data && data.isSuccess) {
                Swal.fire("Excelente !!", "Agencia eliminada !!", "success");
                base.Function.GetAgencieForAdmin();
            } else {
                Swal.fire("Oops...", (data && data.message) || "No se pudo eliminar la agencia.", "error");
            }
        },
        AjaxRequestError: function () {
            base.Function.SetSaving(false);
            Swal.fire("Oops...", "No se pudo conectar con el servidor. Inténtelo nuevamente.", "error");
        },
        btnCreateAgencieClick: function () {
            base.Parameters.agencieId = 0;
            base.Function.OpenModal('Nueva Agencia', 'Registrar', '', true);
        },
        btnSaveModalClick: function () {
            if (base.Parameters.isSaving) {
                return;
            }
            var description = $.trim(base.Control.txtDescription().val());
            if (description === '') {
                base.Function.SetDescriptionError('Ingrese la descripción de la agencia.');
                return;
            }
            if (description.length > base.Parameters.descriptionMaxLength) {
                base.Function.SetDescriptionError('La descripción no puede superar los ' + base.Parameters.descriptionMaxLength + ' caracteres.');
                return;
            }
            var active = base.Control.chkActive().is(':checked');

            base.Function.SetSaving(true);
            if (base.Parameters.agencieId > 0) {
                base.Ajax.AjaxUpdateAgencieForAdmin.data = {
                    agencieId: base.Parameters.agencieId,
                    description: description,
                    active: active
                };
                base.Ajax.AjaxUpdateAgencieForAdmin.submit();
            } else {
                // El usuario que registra lo asigna el servidor a partir de la sesión
                base.Ajax.AjaxInsertAgencieForAdmin.data = {
                    description: description,
                    active: active
                };
                base.Ajax.AjaxInsertAgencieForAdmin.submit();
            }
        }
    };
    base.Ajax = {
        AjaxGetAgencieForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Agencie.Actions.GetAgencieForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetAgencieForAdminSuccess,
            onError: base.Event.AjaxGetAgencieForAdminError
        }),
        AjaxDetailAgencieForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Agencie.Actions.DetailAgencieForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxDetailAgencieForAdminSuccess,
            onError: base.Event.AjaxRequestError
        }),
        AjaxInsertAgencieForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Agencie.Actions.InsertAgencieForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxSaveSuccess,
            onError: base.Event.AjaxRequestError
        }),
        AjaxUpdateAgencieForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Agencie.Actions.UpdateAgencieForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxSaveSuccess,
            onError: base.Event.AjaxRequestError
        }),
        AjaxDeleteAgencieForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.Agencie.Actions.DeleteAgencieForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxDeleteAgencieForAdminSuccess,
            onError: base.Event.AjaxRequestError
        })
    };
    base.Function = {
        GetAgencieForAdmin: function () {
            base.Function.ShowTableMessage('Cargando agencias...', false);
            base.Ajax.AjaxGetAgencieForAdmin.data = {
                number: base.Parameters.currentPage,
                size: base.Parameters.sizePagination
            };
            base.Ajax.AjaxGetAgencieForAdmin.submit();
        },
        FillData: function (listData) {
            base.Control.tbodyTable().empty();
            if (listData.length === 0) {
                base.Function.ShowTableMessage('Aún no hay agencias registradas. Use "Nueva Agencia" para agregar la primera.', false);
                base.Function.UpdatePagination();
                return;
            }
            listData.forEach(function (data) {
                var statusBadge = data.active
                    ? '<span class="badge light badge-success">Activa</span>'
                    : '<span class="badge light badge-danger">Inactiva</span>';
                base.Control.tbodyTable().append('<tr>' +
                    '<td>' +
                    '<div class="dropdown">' +
                    '<button type="button" class="btn btn-success light sharp" data-bs-toggle="dropdown" aria-label="Acciones">' +
                    '<svg width="20px" height="20px" viewBox="0 0 24 24" version="1.1">' +
                    '<g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">' +
                    '<rect x="0" y="0" width="24" height="24" /><circle fill="#000000" cx="5" cy="12" r="2" /><circle fill="#000000" cx="12" cy="12" r="2" /><circle fill="#000000" cx="19" cy="12" r="2" />' +
                    '</g>' +
                    '</svg>' +
                    '</button>' +
                    '<div class="dropdown-menu">' +
                    '<a class="dropdown-item updateData" data-id="' + data.agencieId + '" href="#">Actualizar</a>' +
                    '<a class="dropdown-item text-danger deleteData" data-id="' + data.agencieId + '" data-description="' + base.Function.EscapeHtml(data.description) + '" href="#">Eliminar</a>' +
                    '</div>' +
                    '</div></td>' +
                    '<td style="text-align: center;"><strong>' + data.agencieId + '</strong></td>' +
                    '<td>' + base.Function.EscapeHtml(data.description) + '</td>' +
                    '<td style="text-align: center;">' + statusBadge + '</td>' +
                    '</tr>');
            });
            base.Function.UpdatePagination();
        },
        ShowTableMessage: function (message, isError) {
            base.Control.tbodyTable().html('<tr><td colspan="4" class="text-center py-4 ' + (isError ? 'text-danger' : 'text-muted') + '">' +
                base.Function.EscapeHtml(message) +
                (isError ? ' <a href="#" class="ms-2 retryLoad">Reintentar</a>' : '') +
                '</td></tr>');
            if (isError) {
                base.Control.divPagination().empty();
                base.Control.tbodyTable().find('.retryLoad').on('click', function (e) {
                    e.preventDefault();
                    base.Function.GetAgencieForAdmin();
                });
            }
        },
        UpdatePagination: function () {
            var pagination = base.Control.divPagination();
            var totalPages = base.Parameters.totalPages;
            var currentPage = base.Parameters.currentPage;
            pagination.empty();
            if (totalPages <= 1) {
                return;
            }
            var addItem = function (label, page, isActive, isDisabled) {
                pagination.append('<li class="page-item' + (isActive ? ' active' : '') + (isDisabled ? ' disabled' : '') + '">' +
                    '<a class="page-link" href="#" data-page="' + page + '">' + label + '</a></li>');
            };
            addItem('«', currentPage - 1, false, currentPage === 1);
            // Muestra como máximo 5 páginas alrededor de la actual
            var startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
            var endPage = Math.min(totalPages, startPage + 4);
            for (var i = startPage; i <= endPage; i++) {
                addItem(i, i, i === currentPage, false);
            }
            addItem('»', currentPage + 1, false, currentPage === totalPages);
        },
        clsPaginationClick: function () {
            base.Control.divPagination().on('click', '.page-link', function (e) {
                e.preventDefault();
                var page = parseInt($(this).attr('data-page'), 10);
                if ($(this).parent().hasClass('disabled') || isNaN(page) || page < 1 || page > base.Parameters.totalPages || page === base.Parameters.currentPage) {
                    return;
                }
                base.Parameters.currentPage = page;
                base.Function.GetAgencieForAdmin();
            });
        },
        clsUpdateDataClick: function () {
            base.Control.tbodyTable().on('click', '.updateData', function (e) {
                e.preventDefault();
                base.Parameters.agencieId = parseInt($(this).attr('data-id'), 10);
                base.Ajax.AjaxDetailAgencieForAdmin.data = {
                    agencieId: base.Parameters.agencieId
                };
                base.Ajax.AjaxDetailAgencieForAdmin.submit();
            });
        },
        clsDeleteDataClick: function () {
            base.Control.tbodyTable().on('click', '.deleteData', function (e) {
                e.preventDefault();
                var agencieId = parseInt($(this).attr('data-id'), 10);
                var description = $(this).attr('data-description');
                Swal.fire({
                    title: "¿Eliminar agencia?",
                    text: "Se eliminará la agencia \"" + description + "\". Esta acción no se puede deshacer.",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#d33",
                    confirmButtonText: "Sí, eliminar",
                    cancelButtonText: "Cancelar"
                }).then(function (result) {
                    if (result.isConfirmed) {
                        base.Ajax.AjaxDeleteAgencieForAdmin.data = {
                            agencieId: agencieId
                        };
                        base.Ajax.AjaxDeleteAgencieForAdmin.submit();
                    }
                });
            });
        },
        OpenModal: function (title, saveText, description, active) {
            base.Function.SetSaving(false);
            base.Function.SetDescriptionError(null);
            base.Control.titleModal().text(title);
            base.Control.btnSaveModal().text(saveText).data('text', saveText);
            base.Control.txtDescription().val(description || '');
            base.Control.chkActive().prop('checked', !!active);
            base.Control.modalAgencie().modal('show');
        },
        SetDescriptionError: function (message) {
            base.Control.txtDescription().toggleClass('is-invalid', !!message);
            base.Control.txtDescriptionError().text(message || '');
        },
        SetSaving: function (isSaving) {
            var btn = base.Control.btnSaveModal();
            base.Parameters.isSaving = isSaving;
            btn.prop('disabled', isSaving);
            btn.html(isSaving
                ? '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Guardando...'
                : base.Function.EscapeHtml(btn.data('text') || 'Registrar'));
        },
        // Escapa texto para insertarlo en HTML o en atributos (incluye comillas)
        EscapeHtml: function (value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }
    };
}
