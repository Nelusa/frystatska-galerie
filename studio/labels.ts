import { defineLocaleResourceBundle } from "sanity/i18n"

const defineLabels = (namespace: string, resources: Record<string, string>) =>
  defineLocaleResourceBundle({ locale: "cs-CZ", namespace, resources })

/** Plain words instead of "draft", "published" and "document". */
export const labels = [
  defineLabels("studio", {
    "login.logged-out.title": "Přihlas se prosím znovu",
    "login.logged-out.session-expired": "Správa tě po čase sama odhlásila.",
    "login.logged-out.generic": "Správa tě po čase sama odhlásila.",
    "document-status.last-published": "Naposledy uloženo na web",
    "document-status.not-published": "Zatím není na webu",
    "document-status.published": "Na webu od {{date}}",
    "document-status.published-at": "Na webu od {{date}}",
    "input.files.common.upload-placeholder.file-input-button.text": "Přidat fotku",
    "inputs.files.common.actions-menu.upload.label": "Přidat jinou fotku",
    "inputs.files.common.actions-menu.copy-url.label": "Zkopírovat odkaz na fotku",
    "inputs.files.common.actions-menu.clear-field.label": "Odebrat fotku",
    "inputs.files.common.placeholder.drag-or-paste-to-upload_image": "Zatím bez fotky",
    "inputs.image.actions-menu.crop-image-tooltip": "Oříznout fotku",
    "inputs.image.hotspot-dialog.title": "Oříznout fotku",
    "inputs.imagetool.title": "Co má být vidět",
    "inputs.imagetool.description": "Posuň rohy a ořízni, co na fotce být nemá. Kruh dej na to, co má být vidět vždycky.",
    "inputs.imagetool.load-error": "Fotku se nepodařilo načíst.",
    "asset-source.browse-button.text": "Už nahrané",
    "inputs.array.no-items-label": "Zatím žádné",
    "inputs.array.action.add-item": "Přidat fotku",
  }),
  defineLabels("structure", {
    "pane-header.create-new-button.tooltip": "Přidat",
    "panes.document-header-title.new.text": "{{schemaType}}",
    "browser-document-title.new-document": "{{schemaType}}",
    "action.publish.validation-issues-toast.title": "Ještě to nejde uložit",
    "action.publish.validation-issues-toast.description": "Oprav prosím místa s červeným vykřičníkem.",
    "action.discard-changes.label": "Vrátit, jak to je na webu",
    "action.discard-changes.confirm-dialog.header.text": "Vrátit změny?",
    "action.discard-changes.confirm-dialog.confirm-discard-changes": "Co jsi tu teď změnila, se zahodí a zůstane to, co je na webu.",
    "action.discard-changes.confirm-dialog.confirm-discard-changes-draft": "Tohle ještě není na webu, takže se to celé zahodí.",
    "confirm-delete-dialog.header.text_delete": "Opravdu smazat?",
    "confirm-delete-dialog.confirmation.text_delete": "„<DocumentTitle/>“ zmizí odsud i z webu. Prodané dílo mazat nemusíš, stačí ho označit „Prodáno“.",
    "confirm-delete-dialog.confirmation.text_delete_one": "Zmizí to odsud i z webu. Prodané dílo mazat nemusíš, stačí ho označit „Prodáno“.",
    "confirm-delete-dialog.confirmation.text_delete_other": "Zmizí to odsud i z webu. Prodané dílo mazat nemusíš, stačí ho označit „Prodáno“.",
    "confirm-delete-dialog.confirm-button.text_delete": "Smazat",
    "confirm-delete-dialog.confirm-button.text_delete_one": "Smazat",
    "confirm-delete-dialog.confirm-button.text_delete_other": "Smazat",
    "panes.document-operation-results.operation-success_publish": "Uloženo. Na webu to uvidíš do minuty.",
    "panes.document-operation-results.operation-success_delete": "Smazáno. Z webu to za chvíli zmizí.",
    "panes.document-operation-results.operation-success_discardChanges": "Změny jsou vrácené.",
  }),
]
