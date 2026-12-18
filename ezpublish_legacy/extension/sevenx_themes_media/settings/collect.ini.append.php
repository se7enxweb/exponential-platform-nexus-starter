<?php /* #?ini charset="utf-8"?

[DisplaySettings]
# After a form was sent, the kernel redirects to its result page, content/collectedinfo/<node id>
# (the contact form: design:content/collectedinfo/ng_contact_form.tpl, media's success message).
# It used to redirect to the node's payload view (content/view/payload/<node id>), which the
# request shield answers with 404 (rule EXP-SYSVIEW: no pages by node number in the frontend).
# A form that is sent again with errors still answers with its payload view (the form and its messages).
DisplayList[form]=result

*/ ?>
