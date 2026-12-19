ns('Mitosiz.Site.FranchiseRequirement.Index')
Mitosiz.Site.FranchiseRequirement.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.clsUpdateDataClick();
        base.Control.btnCreateFranchiseRequirement().click(base.Event.btnCreateFranchiseRequirementClick);
        base.Control.btnSaveModal().click(base.Event.btnSaveModalClick);
        base.Ajax.AjaxGetFranchiseRequirementForAdmin.submit();
    };
    base.Parameters = {
        franchiseRequirementId: 0,
        listData: []
    };
    base.Control = {
        tbodyTable: function () { return $('#tbodyFranchiseRequirement'); },
        btnCreateFranchiseRequirement: function () { return $('#btnCreateFranchiseRequirement'); },
        modalSave: function () { return $('#modalSave'); },
        btnSaveModal: function () { return $('#btnSaveModal'); },
        txtStartDate: function () { return $('#txtStartDate'); },
        txtEndDate: function () { return $('#txtEndDate'); },
        slcActive: function () { return $('#slcActive'); },
    };
    base.Event = {
        AjaxGetFranchiseRequirementForAdminSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Parameters.listData = data.data;
                    base.Function.FillData(data.data);
                }
                else {
                    Swal.fire("Oops...", data.message || "No se pudieron obtener las fechas", "error");
                }
            }
        },
        AjaxSaveFranchiseRequirementSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    Swal.fire("Excelente !!", "Fechas guardadas !!", "success");
                    base.Control.modalSave().modal('hide');
                    base.Ajax.AjaxGetFranchiseRequirementForAdmin.submit();
                }
                else {
                    Swal.fire("Oops...", data.message || "Ocurrió un error, Por favor intententelo nuevamente", "error");
                }
            }
        },
        btnCreateFranchiseRequirementClick: function () {
            base.Function.FillDataModal({ franchiseRequirementId: 0, startDate: "", endDate: "", active: true });
        },
        btnSaveModalClick: function () {
            if (base.Control.txtStartDate().val() == "") {
                Swal.fire("Oops...", "Ingrese la fecha de inicio", "error");
                return;
            }
            base.Ajax.AjaxSaveFranchiseRequirement.data = {
                franchiseRequirementId: base.Parameters.franchiseRequirementId,
                startDate: base.Control.txtStartDate().val(),
                endDate: base.Control.txtEndDate().val(),
                active: base.Control.slcActive().val() == "1"
            };
            base.Ajax.AjaxSaveFranchiseRequirement.submit();
        },
    };
    base.Ajax = {
        AjaxGetFranchiseRequirementForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.FranchiseRequirement.Actions.GetFranchiseRequirementForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetFranchiseRequirementForAdminSuccess
        }),
        AjaxSaveFranchiseRequirement: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.FranchiseRequirement.Actions.SaveFranchiseRequirement,
            autoSubmit: false,
            onSuccess: base.Event.AjaxSaveFranchiseRequirementSuccess
        }),
    };
    base.Function = {
        FillData: function (listData) {
            base.Control.tbodyTable().empty();
            listData.forEach(function (data) {
                base.Control.tbodyTable().append('<tr style="text-align: center;">' +
                    '<td><button type="button" class="btn btn-primary shadow btn-s sharp me-1 updateData" value="' + data.franchiseRequirementId + '" title="Actualizar">' +
                    '<i class="fas fa-pencil-alt"></i></button></td>' +
                    '<td>' + data.startDate + '</td>' +
                    '<td>' + (data.endDate || 'Sin fecha de fin') + '</td>' +
                    '<td>' + (data.active ? 'Activo' : 'Inactivo') + '</td>' +
                    '</tr>');
            });
        },
        clsUpdateDataClick: function () {
            base.Control.tbodyTable().on('click', '.updateData', function () {
                var id = parseInt($(this).attr('value'), 10);
                var item = base.Parameters.listData.find(function (x) { return x.franchiseRequirementId === id; });
                base.Function.FillDataModal(item);
            });
        },
        FillDataModal: function (data) {
            base.Parameters.franchiseRequirementId = data.franchiseRequirementId;
            base.Control.txtStartDate().datepicker({ autoclose: true }).datepicker("setDate", data.startDate);
            base.Control.txtEndDate().datepicker({ autoclose: true }).datepicker("setDate", data.endDate);
            base.Control.slcActive().val(data.active ? "1" : "0");
            base.Control.slcActive().selectpicker('refresh');
            base.Control.modalSave().modal('show');
        },
    };
}
