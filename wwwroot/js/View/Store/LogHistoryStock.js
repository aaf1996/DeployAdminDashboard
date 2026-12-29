ns('Mitosiz.Site.LogHistoryStock.Index')
Mitosiz.Site.LogHistoryStock.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.InitializeDates();
        base.Function.SetFiltersFromUrl();
        base.Ajax.AjaxGetStoresDropDown.submit();
        base.Function.GetLogHistoryStockAdmin();
        base.Function.clsNumberPagination();
        base.Control.btnSearch().click(base.Event.btnSearchClick);
        base.Control.btnClear().click(base.Event.btnClearClick);
        base.Control.btnReport().click(base.Event.btnReportClick);
    };
    base.Parameters = {
        currentPage: 1,
        totalPages: 1,
        sizePagination: 10,
        storeIdFromUrl: 0,
        // Filtros de la última búsqueda: la paginación y el reporte usan lo que se ve en la tabla
        filters: {}
    };
    base.Control = {
        divPagination: function () { return $('#pagination'); },
        tbodyTable: function () { return $('#tbodyLogHistoryStock'); },
        lblTotalRecords: function () { return $('#lblTotalRecords'); },
        txtStartDate: function () { return $('#txtStartDate'); },
        txtEndDate: function () { return $('#txtEndDate'); },
        slcStore: function () { return $('#slcStore'); },
        slcTypeOperation: function () { return $('#slcTypeOperation'); },
        txtProductName: function () { return $('#txtProductName'); },
        txtUserName: function () { return $('#txtUserName'); },
        btnSearch: function () { return $('#btnSearch'); },
        btnClear: function () { return $('#btnClear'); },
        btnReport: function () { return $('#btnReport'); },
    };
    base.Event = {
        AjaxGetLogHistoryStockForAdminSuccess: function (data) {
            if (data && data.isSuccess && data.data) {
                base.Parameters.totalPages = data.data.totalPages;
                base.Control.lblTotalRecords().text(data.data.totalRecords + (data.data.totalRecords == 1 ? " movimiento" : " movimientos"));
                base.Function.FillData(data.data.logHistoryStockForAdmin);
            }
            else {
                base.Function.ShowToastrError("No se pudo obtener el historial. Inténtelo nuevamente.");
            }
        },
        AjaxGetStoresDropDownSuccess: function (data) {
            if (data && data.isSuccess) {
                data.data.forEach(function (store) {
                    base.Control.slcStore().append($('<option>').val(store.storeId).text(store.storeName));
                });
                base.Control.slcStore().val(base.Parameters.storeIdFromUrl);
                base.Control.slcStore().selectpicker('refresh');
            }
        },
        AjaxGenerateLogHistoryStockReportSuccess: function (data) {
            if (data && data.isSuccess && data.data) {
                window.open('https://api.yosoymitosis.com/StaticFiles/ReportStoreInventory/' + data.data);
            }
            else {
                base.Function.ShowToastrError("No se pudo generar el reporte. Inténtelo nuevamente.");
            }
        },
        btnSearchClick: function () {
            base.Parameters.currentPage = 1;
            base.Function.SetFilters();
            base.Function.GetLogHistoryStockAdmin();
        },
        btnClearClick: function () {
            base.Function.ClearFilters();
            base.Parameters.currentPage = 1;
            base.Function.SetFilters();
            base.Function.GetLogHistoryStockAdmin();
        },
        btnReportClick: function () {
            base.Ajax.AjaxGenerateLogHistoryStockReport.data = base.Parameters.filters;
            base.Ajax.AjaxGenerateLogHistoryStockReport.submit();
        },
    };
    base.Ajax = {
        AjaxGetLogHistoryStockForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.LogHistoryStock.Actions.GetLogHistoryStockForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetLogHistoryStockForAdminSuccess
        }),
        AjaxGetStoresDropDown: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.LogHistoryStock.Actions.GetStoresDropDown,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetStoresDropDownSuccess
        }),
        AjaxGenerateLogHistoryStockReport: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.LogHistoryStock.Actions.GenerateLogHistoryStockReport,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGenerateLogHistoryStockReportSuccess
        }),
    };
    base.Function = {
        UpdatePagination: function () {
            base.Control.divPagination().empty();
            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link number-page" href="#" id="prev">«</a></li>');

            if (base.Parameters.totalPages <= 5) {
                for (var i = 1; i <= base.Parameters.totalPages; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link number-page" href="#">' + i + '</a></li>');
                }
            } else {
                var startPage = Math.max(1, base.Parameters.currentPage - 2);
                var endPage = Math.min(base.Parameters.totalPages, base.Parameters.currentPage + 2);

                if (base.Parameters.currentPage >= base.Parameters.totalPages - 2) {
                    startPage = base.Parameters.totalPages - 4;
                }

                if (startPage > 1) {
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link number-page" href="#">1</a></li>');
                    if (startPage > 2) {
                        if (base.Parameters.currentPage != base.Parameters.totalPages) {
                            endPage--;
                        }
                        startPage++;
                        var valueHidden = startPage - 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link number-page" href="#">..</a></li>');
                    }
                }

                for (var i = startPage; i <= endPage; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link number-page" href="#">' + i + '</a></li>');
                }

                if (endPage < base.Parameters.totalPages) {
                    if (endPage < base.Parameters.totalPages - 1) {
                        var valueHidden = endPage + 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link number-page" href="#">..</a></li>');
                    }
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link number-page" href="#">' + base.Parameters.totalPages + '</a></li>');
                }
            }

            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link number-page" href="#" id="next">»</a></li>');
        },
        clsNumberPagination: function () {
            var parentElement = $(document);
            parentElement.on('click', '.number-page', function (e) {
                e.preventDefault();
                var page = $(this).text();
                if (page === '«') {
                    if (base.Parameters.currentPage > 1) {
                        base.Parameters.currentPage--;
                    }
                } else if (page === '»') {
                    if (base.Parameters.currentPage < base.Parameters.totalPages) {
                        base.Parameters.currentPage++;
                    }
                } else if (page === '..') {
                    base.Parameters.currentPage = parseInt($(this).attr('value-hidden'));
                } else {
                    base.Parameters.currentPage = parseInt(page);
                }
                base.Function.GetLogHistoryStockAdmin();
            });
        },
        InitializeDates: function () {
            $('#txtStartDate, #txtEndDate').datepicker({
                autoclose: true,
                todayHighlight: true,
                format: 'dd/mm/yyyy'
            });
            base.Function.SetDefaultDates();
        },
        SetDefaultDates: function () {
            var startDate = new Date();
            startDate.setDate(startDate.getDate() - 30);
            base.Control.txtStartDate().datepicker("setDate", startDate);
            base.Control.txtEndDate().datepicker("setDate", new Date());
        },
        // Desde Gestionar Stock llega la tienda y el producto: se muestra todo su historial
        SetFiltersFromUrl: function () {
            var params = new URLSearchParams(window.location.search);
            if (params.get('productName')) {
                base.Parameters.storeIdFromUrl = parseInt(params.get('storeId')) || 0;
                base.Control.txtProductName().val(params.get('productName'));
                base.Control.txtStartDate().val("").datepicker("update");
                base.Control.txtEndDate().val("").datepicker("update");
            }
            base.Function.SetFilters();
            base.Parameters.filters.storeId = base.Parameters.storeIdFromUrl;
        },
        SetFilters: function () {
            base.Parameters.filters = {
                startDateString: base.Control.txtStartDate().val(),
                endDateString: base.Control.txtEndDate().val(),
                storeId: parseInt(base.Control.slcStore().val()) || 0,
                productName: base.Control.txtProductName().val().trim(),
                typeOperation: parseInt(base.Control.slcTypeOperation().val()) || 0,
                userName: base.Control.txtUserName().val().trim()
            };
        },
        GetLogHistoryStockAdmin: function () {
            base.Ajax.AjaxGetLogHistoryStockForAdmin.data = $.extend({
                number: base.Parameters.currentPage,
                size: base.Parameters.sizePagination
            }, base.Parameters.filters);
            base.Ajax.AjaxGetLogHistoryStockForAdmin.submit();
        },
        FillData: function (listData) {
            base.Control.tbodyTable().empty();
            if (listData.length == 0) {
                base.Control.tbodyTable().append('<tr><td colspan="9" style="text-align: center;">No se encontraron movimientos con estos filtros</td></tr>');
            }
            listData.forEach(function (data) {
                var isIncome = data.quantity > 0;
                var styleStock = data.stockAfter < 0 ? 'text-danger' : '';
                // El socio o mayorista se agrega solo cuando es distinto de quien hizo la operación
                var related = data.relatedName && data.relatedName != data.responsibleName ? '<br><small>' + base.Function.Encode(data.relatedName) + '</small>' : '';
                base.Control.tbodyTable().append('<tr style="text-align: center;">' +
                    '<td style="white-space: nowrap;">' + data.creationDateString + '<br><small>' + data.creationTimeString + '</small></td>' +
                    '<td style="white-space: normal;">' + base.Function.Encode(data.storeName) + '</td>' +
                    '<td style="white-space: normal;">' + base.Function.Encode(data.productName) + '</td>' +
                    '<td style="white-space: normal;">' + base.Function.Encode(data.nameOperation) + '</td>' +
                    '<td><strong class="' + (isIncome ? 'text-success' : 'text-danger') + '">' + (isIncome ? '+' : '') + data.quantity + '</strong></td>' +
                    '<td style="white-space: nowrap;">' + base.Function.Encode(data.stockBefore) + ' → <strong class="' + styleStock + '">' + base.Function.Encode(data.stockAfter) + '</strong></td>' +
                    '<td style="white-space: normal;">' + base.Function.Encode(data.responsibleName) + related + '</td>' +
                    '<td>' + base.Function.Encode(data.referenceId) + '</td>' +
                    '<td style="white-space: normal; min-width: 150px;">' + base.Function.Encode(data.reason) + '</td>' +
                    '</tr>');
            });
            base.Function.UpdatePagination();
        },
        ClearFilters: function () {
            base.Function.SetDefaultDates();
            base.Control.slcStore().val("0").selectpicker('refresh');
            base.Control.slcTypeOperation().val("0").selectpicker('refresh');
            base.Control.txtProductName().val("");
            base.Control.txtUserName().val("");
        },
        // Los nombres y motivos los escriben los usuarios: se muestran como texto, no como HTML
        Encode: function (value) {
            return value === null || value === undefined || value === '' ? '-' : $('<div>').text(value).html();
        },
        ShowToastrError: function (message) {
            toastr.error(message, "Oops...", {
                timeOut: 5e3,
                closeButton: !0,
                progressBar: !0,
                positionClass: "toast-top-right",
                preventDuplicates: !0
            })
        },
    };
}
