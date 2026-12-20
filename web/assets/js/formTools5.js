var formHelper = {
    Stage: {
        Start: 1,
        ErrorReceived: 2,
        AllErrorsReceived: 3,
        NoErrors: 4
    },

    submitForm: function(form, submitButtonName, errorCallback, notifyType) {
        var customEvent = errorCallback;
        var proceed = true;

        if (doBeforeSubmitForm) {
            proceed = doBeforeSubmitForm();
        }

        if (proceed) {
            errorCallback = this.ajaxValidationErrorCallback;

            var $form = jQuery(form);
            errorCallback(formHelper.Stage.Start);

            $ProMesh.ValidateForm($form, function(valResult) {
                if (valResult.Success) {
                    errorCallback(formHelper.Stage.NoErrors);

                    if (submitButtonName && submitButtonName.length > 0)
                        jQuery("<input type='hidden' value='*' />").prependTo($form).attr("name", submitButtonName).val(jQuery("input[name=" + submitButtonName + "]").val());

                    $form.submit();
                    return;
                }

                jQuery.each(valResult.Messages, function(i, msg) {
                    errorCallback(formHelper.Stage.ErrorReceived, msg.Message, msg.ControlNames);
                });

                errorCallback(formHelper.Stage.AllErrorsReceived);
                if (customEvent) {
                    customEvent();
                }
            });
        }
    },
    ajaxValidationErrorCallback: function(phase, errorMsg, fieldNames) {
        var $valSummary = jQuery(".ValidationSummary ul");

        if (phase == formHelper.Stage.Start) {
            jQuery('.ValidationSummary').hide();
            $valSummary.parent().hide();
            $valSummary.empty();

            jQuery("form .error_box").removeClass("error_box");

            return;
        }

        if (phase == formHelper.Stage.ErrorReceived) {
            // jQuery("<li>").appendTo($valSummary).text(errorMsg);
 
            jQuery.each(fieldNames, function(i, name) {
				jQuery("textarea[name='" + name + "']").addClass("error_box");
                jQuery("input[name=" + name + "]").addClass("error_box");
                jQuery('#' + name).addClass("error_box");
            });
            jQuery.each(fieldNames, function(i, name) {
                jQuery("<li>").appendTo('#' + name + '_err ul').text(errorMsg);
            });
            jQuery('.ValidationSummary').show();
            return;
        }

        if (phase == formHelper.Stage.AllErrorsReceived) {
            $valSummary.parent().fadeIn("medium");

            return;
        }
    },
    bindButton: function(button, notifyType, customEventForFail) {
        jQuery(button).click(function() {
            formHelper.submitForm(jQuery(button)[0].form, jQuery(button).attr("name"), customEventForFail);
            return false;
        });
    }
}
