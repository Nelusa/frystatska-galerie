import { defineLocaleResourceBundle } from "sanity/i18n"

const defineLabels = (namespace: string, resources: Record<string, string>) =>
  defineLocaleResourceBundle({ locale: "cs-CZ", namespace, resources })

/** Plain words instead of "draft", "published" and "document". */
export const labels = [
  defineLabels("studio", {
    "release.chip.draft": "Úpravy",
    "release.chip.global.drafts": "Úpravy",
    "release.chip.published": "Na webu",
    "document-status.last-published": "Naposledy uloženo na web",
    "document-status.not-published": "Zatím není na webu",
    "document-status.published": "Na webu od {{date}}",
    "document-status.published-at": "Na webu od {{date}}",
    "input.files.common.upload-placeholder.file-input-button.text": "Přidat fotku",
    "inputs.files.common.actions-menu.upload.label": "Přidat jinou fotku",
    "inputs.files.common.placeholder.drag-or-paste-to-upload_image": "Zatím bez fotky",
    "asset-source.browse-button.text": "Už nahrané",
  }),
  defineLabels("structure", {
    "pane-header.create-new-button.tooltip": "Přidat",
    "panes.document-header-title.new.text": "{{schemaType}}",
    "browser-document-title.new-document": "{{schemaType}}",
    "banners.published.see-draft.text": "Takhle je to teď na webu.",
    "banners.published.see-draft.action": "Zpátky k úpravám",
    "status-bar.document-status-pulse.status.saved.text": "Zapsáno",
    "status-bar.document-status-pulse.status.syncing.text": "Zapisuji…",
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
    "confirm-delete-dialog.header.text_unpublish": "Stáhnout z webu?",
    "confirm-delete-dialog.confirmation.text_unpublish": "„<DocumentTitle/>“ zmizí z webu, ale tady zůstane.",
    "confirm-delete-dialog.confirm-button.text_unpublish": "Stáhnout z webu",
    "panes.document-operation-results.operation-success_publish": "Uloženo. Na webu to uvidíš do minuty.",
    "panes.document-operation-results.operation-success_unpublish": "Staženo z webu. Dál to najdeš v Úpravách.",
    "panes.document-operation-results.operation-success_delete": "Smazáno. Z webu to za chvíli zmizí.",
    "panes.document-operation-results.operation-success_discardChanges": "Změny jsou vrácené.",
  }),
]
