import type { TourLocale, TourLocaleBundle } from "./tour-types";

export const TOUR_TRANSLATIONS: Record<TourLocale, TourLocaleBundle> = {
  en: {
    ui: {
      takeTour: "Product tour",
      essentials: "Essentials",
      fullTour: "Full tour",
      next: "Next",
      back: "Back",
      finish: "Finish",
      restart: "Restart",
      close: "Close tour",
      stepOf: (current, total) => `${current} of ${total}`,
      beforeStart: "Before you start",
      wizardStep: (step) => `Step ${step} of 6`,
      kinds: {
        req: "Required",
        opt: "Optional",
        info: "Good to know",
      },
      legend: {
        req: "Required step",
        opt: "Optional",
        info: "Good to know",
      },
    },
    steps: {
      "copilots-create": {
        title: "A copilot is one campaign",
        body: "It holds who you contact, what you send them and when. You build your first one in six steps, and nothing goes out until you press launch.",
        anchor: "Create New Copilot",
      },
      "copilots-workflow": {
        title: "Six steps, trackable at a glance",
        body: "Each row shows every stage from Setup to Take-off. Click any step pill or row to open that part of the workflow directly.",
        anchor: "Workflow status",
      },
      "step1-name": {
        title: "This name is just for you",
        body: "It only shows up in your own dashboard. Nobody you contact will ever see it, so pick something you will still recognise in three months.",
        anchor: "Copilot Name",
      },
      "step1-desc": {
        title: "One line is plenty",
        body: "Optional. It becomes handy later, when several copilots are running and you need to remember what this one was about.",
        anchor: "Description",
      },
      "step1-goal": {
        title: "Put a number on it",
        body: '"Book 20 meetings a month" is something you can check later. "Get more leads" is not.',
        anchor: "Goal",
      },
      "step1-summary": {
        title: "This panel follows you",
        body: "It updates as you configure settings across the wizard, so you can always see where you are. Every setting stays editable later.",
        anchor: "Copilot Summary",
      },
      "step1-continue": {
        title: "Save as you go",
        body: "Save & Continue takes you to step 2 and keeps what you have entered. Use the stepper above anytime to revisit completed steps.",
        anchor: "Save & Continue",
      },
      "step2-oauth": {
        title: "Gmail or Outlook, one click",
        body: "Pick the provider your address is on and sign in as you normally would. Emailcopilot never sees or stores your password.",
        anchor: "Recommended",
      },
      "step2-smtp": {
        title: "Any other address",
        body: "If your email is hosted somewhere else, connect it here using SMTP / IMAP credentials from your provider. Everything after that works the same.",
        anchor: "Connect other email provider",
      },
      "step2-why": {
        title: "Replies come straight back to you",
        body: "Your emails go out from your own address, so answers land directly in your usual inbox. No new mailbox to check, nothing to install.",
        anchor: "4. Replies stay in your inbox",
      },
      "step2-saved": {
        title: "Reuse connected inboxes",
        body: "Any mailbox you connect stays available here. Click one to select which inbox this copilot will send from.",
        anchor: "Connected accounts",
      },
      "step2-continue": {
        title: "Greyed out on purpose",
        body: "The button unlocks once an account is selected or connected. Without a sending address, a copilot has nothing to send from.",
        anchor: "Save & Continue",
      },
      "step3-industry": {
        title: "One industry per audience",
        body: "Pick the trade you want to reach. It is the only filter field you must fill in. For a second trade, build another audience.",
        anchor: "Industry",
      },
      "step3-country": {
        title: "Pick target countries",
        body: "Choose the countries where your target companies operate. You can add more than one country to reach multiple markets from a single audience.",
        anchor: "Country",
      },
      "step3-city": {
        title: "Narrow down by city (optional)",
        body: "Keep this switch off to search across all cities in the selected countries, or turn it on to pick exact cities.",
        anchor: "City",
      },
      "step3-size": {
        title: "Watch this audience count",
        body: "The sidebar shows matched companies once scraped, along with five size levels from Limited to Massive so you know how fast your list will run.",
        anchor: "Est. audience size",
      },
      "step3-saved": {
        title: "Your saved audiences",
        body: "Every audience you create is kept here. Click any card to reuse it on another copilot instead of setting the filters again.",
        anchor: "Your Target Audience",
      },
      "step3-continue": {
        title: "Save to link it",
        body: "Clicking Save & Continue saves the audience filters or selected card and links it cleanly to this copilot.",
        anchor: "Save & Continue",
      },
      "step4-name": {
        title: "Name it after the offer",
        body: "Not just the campaign. The same template can serve several copilots while keeping each template reusable.",
        anchor: "Template name",
      },
      "step4-steps": {
        title: "Craft your initial email",
        body: "This outlines your outreach step. Write the opening email here so every lead gets a clear, personal first touch.",
        anchor: "Steps",
      },
      "step4-subject": {
        title: "Short beats clever",
        body: "A few words under 50 characters works best because mobile phones cut longer subjects. Using {{companyName}} helps the email read like a real 1-to-1 note.",
        anchor: "Subject line",
      },
      "step4-body": {
        title: "Around 100 words",
        body: "Two or three short paragraphs: one idea, one question, one easy way to reply. Short cold emails get read to the end and earn more replies.",
        anchor: "Email body",
      },
      "step4-variables": {
        title: "Variables fill themselves in",
        body: "Click any variable to insert it into your subject or body. Each tag is swapped with the real company and sender details right before sending.",
        anchor: "Variables",
      },
      "step4-test": {
        title: "See it before they do",
        body: "This button sends the rendered email to your connected inbox so you can inspect formatting and filled variables before prospects ever receive it.",
        anchor: "Send test email",
      },
      "step4-toast": {
        title: "Test email sent",
        body: "The test email has been sent to your connected inbox. This is test mode — it goes only to you, not to prospects.",
        anchor: "Test email confirmation",
      },
      "step4-saved": {
        title: "Your saved templates",
        body: "Saved templates live here with their subject previews. Click any card to load it into the editor and reuse it in one click.",
        anchor: "Your Templates",
      },
      "step4-continue": {
        title: "One step to go",
        body: "You now have the who and the what. Step 5 is purely about when emails go out.",
        anchor: "Save & Continue",
      },
      "step5-name": {
        title: "Give the schedule a name",
        body: "Like audiences and templates, schedules get saved and reused. Clear names like Weekday mornings show what they do at a glance.",
        anchor: "Schedule Name (if creating new)",
      },
      "step5-limit": {
        title: "Set your daily pace",
        body: "30 a day is a steady starting pace for a newer inbox, and you can raise it later. The daily cap protects your sender reputation.",
        anchor: "Daily send limit",
      },
      "step5-days": {
        title: "Pick the days they work",
        body: "Monday to Friday is active by default. Add Saturday or Sunday only if the businesses you reach check email over the weekend.",
        anchor: "Active days",
      },
      "step5-hours": {
        title: "Their hours, not yours",
        body: "Sending hours run in the timezone selected right below. Match the timezone and business hours of your prospects.",
        anchor: "Sending hours",
      },
      "step5-presets": {
        title: "Your saved schedules",
        body: "Reuse an existing Flight Schedule with one click, or adjust fields above to save a new copy without changing schedules used by other copilots.",
        anchor: "Your Flight Schedules",
      },
      "step5-volume": {
        title: "How long your list will take",
        body: "Multiplies your daily limit by active days/month to estimate monthly throughput. Compare it with your audience size.",
        anchor: "Est. monthly volume",
      },
      "step5-continue": {
        title: "The schedule sets the pace",
        body: "Save & Continue attaches this Flight Schedule and moves to Step 6 Take-off so you can review everything before sending.",
        anchor: "Save & Continue",
      },
      "step6-review": {
        title: "One last look",
        body: "Every choice on one screen. Click any summary card if you spot something to tweak before Take-off.",
        anchor: "Review your copilot",
      },
      "step6-actions": {
        title: "Three buttons, only launch sends",
        body: "Send test email drops a preview in your inbox. Save as Draft parks the setup safely. Launch Copilot starts outbound sending, and you can pause anytime.",
        anchor: "Launch Copilot",
      },
      "live-done": {
        title: "Your copilot is live",
        body: "It will start sending emails according to your Flight Schedule. You can pause or edit it anytime from the dashboard.",
        anchor: "Copilot launched",
      },
      "live-test-copy": {
        title: "Test emails are test-only",
        body: "Any test email you send goes only to your connected inbox. It never reaches prospects.",
        anchor: "Test email notice",
      },
      "dep-table": {
        title: "Your departure board",
        body: "Every copilot you launch appears here with its live status, replies, and send metrics. Click a row to dive in.",
        anchor: "Departure table",
      },
      "dep-actions-menu": {
        title: "Quick actions per copilot",
        body: "Open the menu to pause, edit, view replies, or duplicate any copilot without leaving this page.",
        anchor: "Actions menu",
      },
      "dep-replies": {
        title: "Replies land here",
        body: "When prospects answer, their emails show up in this view so you can respond fast without switching tools.",
        anchor: "Replies section",
      },
      "dash2-emails-sent": {
        title: "Total emails sent",
        body: "How many emails your copilots have delivered since launch. Updates in real time as sends go out.",
        anchor: "Emails sent KPI",
      },
      "dash2-replies": {
        title: "Total replies received",
        body: "Count of prospect replies across all live copilots. A good proxy for how well your messaging lands.",
        anchor: "Replies KPI",
      },
      "dash2-reply-rate": {
        title: "Reply rate",
        body: "Replies divided by emails sent. Above 5% is strong for cold outreach; use it to benchmark templates.",
        anchor: "Reply rate KPI",
      },
      "dash2-copilots": {
        title: "Active copilots",
        body: "Number of copilots currently live and sending. Paused or draft copilots are not counted here.",
        anchor: "Copilots KPI",
      },
      "dash2-performance": {
        title: "Performance over time",
        body: "A rolling chart of sends, opens, and replies so you can spot trends and correlate changes to templates or schedules.",
        anchor: "Performance chart",
      },
      "dash2-w-cop": {
        title: "Your copilots at a glance",
        body: "Quick list of live and draft copilots. Click any row to open its full departure view.",
        anchor: "Copilots card",
      },
      "dash2-w-dep": {
        title: "Departure shortcut",
        body: "One click opens the full departure page with replies, status, and per-copilot metrics.",
        anchor: "Departure card",
      },
      "dash2-quick-start": {
        title: "Build another copilot",
        body: "Starts the six-step wizard from scratch. Your saved audiences, templates, and schedules are ready to reuse.",
        anchor: "Quick start",
      },
      "dash2-plan": {
        title: "Your current plan",
        body: "Shows your subscription tier, email allowance, and upgrade options. Limits are enforced at send time.",
        anchor: "Plan bar",
      },
      "relaunch-note": {
        title: "Editing pauses live sending",
        body: "Opening an active or running copilot pauses sending while you edit so half-finished changes never go out.",
        anchor: "Editing pauses this copilot until you launch it again.",
      },
      "relaunch-btn": {
        title: "Click to resume sending",
        body: "When your edits are done, press Re-launch Copilot to put it back in the air. Sending resumes on the next schedule tick.",
        anchor: "Re-launch Copilot",
      },
    },
  },

  fr: {
    ui: {
      takeTour: "Tour produit",
      essentials: "L'essentiel",
      fullTour: "Tour complet",
      next: "Suivant",
      back: "Retour",
      finish: "Terminer",
      restart: "Recommencer",
      close: "Fermer la visite",
      stepOf: (current, total) => `${current} sur ${total}`,
      beforeStart: "Avant de commencer",
      wizardStep: (step) => `Étape ${step} sur 6`,
      kinds: {
        req: "Obligatoire",
        opt: "Facultatif",
        info: "Bon à savoir",
      },
      legend: {
        req: "Étape obligatoire",
        opt: "Facultatif",
        info: "Bon à savoir",
      },
    },
    steps: {
      "copilots-create": {
        title: "Un copilot, c'est une campagne",
        body: "Il contient qui vous contactez, ce que vous leur envoyez et quand. Vous construisez le premier en six étapes, et rien ne part tant que vous n'avez pas appuyé sur lancer.",
        anchor: "Créer un copilot",
      },
      "copilots-workflow": {
        title: "Six étapes suivies d'un coup d'œil",
        body: "Chaque ligne affiche l'avancement de la configuration jusqu'au Take-off. Cliquez sur une pastille d'étape ou une ligne pour y accéder directement.",
        anchor: "Statut du workflow",
      },
      "step1-name": {
        title: "Ce nom n'est que pour vous",
        body: "Il n'apparaît que dans votre tableau de bord. Personne que vous contactez ne le verra : choisissez un nom que vous reconnaîtrez encore dans trois mois.",
        anchor: "Nom du copilot",
      },
      "step1-desc": {
        title: "Une ligne suffit",
        body: "Facultatif. C'est pratique plus tard, quand plusieurs copilots tournent et qu'il faut se rappeler à quoi servait celui-ci.",
        anchor: "Description",
      },
      "step1-goal": {
        title: "Mettez un chiffre",
        body: "« Décrocher 20 rendez-vous par mois », vous pourrez le vérifier plus tard. « Avoir plus de leads », non.",
        anchor: "Objectif",
      },
      "step1-summary": {
        title: "Ce panneau vous suit",
        body: "Il se met à jour au fil de vos choix sur les six étapes pour garder vos réglages visibles. Tout reste modifiable par la suite.",
        anchor: "Résumé du copilot",
      },
      "step1-continue": {
        title: "Enregistrez au fur et à mesure",
        body: "Enregistrer et continuer vous emmène à l'étape 2 en gardant ce que vous avez saisi. Utilisez les étapes ci-dessus à tout moment pour revenir en arrière.",
        anchor: "Enregistrer et continuer",
      },
      "step2-oauth": {
        title: "Gmail ou Outlook, un clic",
        body: "Choisissez le service de votre adresse et connectez-vous comme d'habitude. Emailcopilot ne voit ni ne stocke jamais votre mot de passe.",
        anchor: "Recommandé",
      },
      "step2-smtp": {
        title: "Toute autre adresse",
        body: "Si votre email est hébergé ailleurs, connectez-le ici avec les paramètres SMTP / IMAP de votre fournisseur. Tout le reste fonctionne pareil.",
        anchor: "Connecter un autre fournisseur d'e-mails",
      },
      "step2-why": {
        title: "Les réponses reviennent droit chez vous",
        body: "Vos emails partent de votre propre adresse : les réponses arrivent donc dans votre boîte habituelle, sans nouvel outil à surveiller.",
        anchor: "4. Les réponses restent dans votre boîte",
      },
      "step2-saved": {
        title: "Réutiliser vos boîtes connectées",
        body: "Chaque compte relié reste disponible ici. Cliquez dessus pour choisir l'adresse d'envoi de ce copilot.",
        anchor: "Comptes connectés",
      },
      "step2-continue": {
        title: "Grisé exprès",
        body: "Le bouton s'active dès qu'un compte est sélectionné ou connecté. Sans adresse d'envoi, un copilot ne peut rien envoyer.",
        anchor: "Enregistrer et continuer",
      },
      "step3-industry": {
        title: "Un secteur par audience",
        body: "Choisissez le métier que vous voulez toucher : c'est le seul critère obligatoire. Pour un second métier, créez une autre audience.",
        anchor: "Secteur",
      },
      "step3-country": {
        title: "Choisir les pays ciblés",
        body: "Ajoutez un ou plusieurs pays où se trouvent les entreprises à contacter pour couvrir plusieurs marchés depuis une seule audience.",
        anchor: "Pays",
      },
      "step3-city": {
        title: "Affiner par ville (facultatif)",
        body: "Laissez l'interrupteur désactivé pour rechercher dans tout le pays, ou activez-le pour sélectionner des villes précises.",
        anchor: "Ville",
      },
      "step3-size": {
        title: "Surveillez ce chiffre",
        body: "Le panneau affiche le volume d'entreprises après collecte ainsi que cinq niveaux de taille (Limité à Massif) pour évaluer votre vivier.",
        anchor: "Taille estimée de l'audience",
      },
      "step3-saved": {
        title: "Vos audiences enregistrées",
        body: "Chaque audience créée est conservée ici. Cliquez sur une fiche pour la réutiliser immédiatement sur un autre copilot.",
        anchor: "Votre audience cible",
      },
      "step3-continue": {
        title: "Enregistrez pour la rattacher",
        body: "Enregistrer et continuer sauvegarde les critères ou relie l'audience choisie à ce copilot avant de rédiger le message.",
        anchor: "Enregistrer et continuer",
      },
      "step4-name": {
        title: "Nommez-le d'après l'offre",
        body: "Un même modèle peut servir plusieurs copilots et être réutilisé à travers vos campagnes.",
        anchor: "Nom du modèle",
      },
      "step4-steps": {
        title: "Préparez le premier email",
        body: "L'onglet Étapes présente la structure du message. Rédigez ici le premier contact que recevront vos prospects.",
        anchor: "Étapes",
      },
      "step4-subject": {
        title: "Court vaut mieux que malin",
        body: "Moins de 50 caractères évite que l'objet soit coupé sur mobile. Insérer {{companyName}} donne immédiatement un ton personnalisé.",
        anchor: "Objet",
      },
      "step4-body": {
        title: "Autour de 100 mots",
        body: "Deux ou trois paragraphes courts : une idée, une question, une seule façon de répondre. Les messages brefs obtiennent davantage de réponses.",
        anchor: "Corps de l'e-mail",
      },
      "step4-variables": {
        title: "Les variables se remplissent seules",
        body: "Cliquez sur une variable pour l'insérer dans l'objet ou le texte. Chaque balise est remplacée par les vraies informations juste avant l'envoi.",
        anchor: "Variables",
      },
      "step4-test": {
        title: "Voyez-le avant eux",
        body: "Envoie l'email dans votre propre boîte avec les variables renseignées afin de relire exactement ce que recevra un prospect.",
        anchor: "Envoyer un e-mail de test",
      },
      "step4-toast": {
        title: "E-mail de test envoyé",
        body: "L'e-mail de test a été envoyé dans votre boîte connectée. C'est le mode test — il va uniquement vers vous, pas vers les prospects.",
        anchor: "Confirmation e-mail de test",
      },
      "step4-saved": {
        title: "Vos modèles enregistrés",
        body: "Retrouvez ici tous vos modèles enregistrés. Cliquez sur l'un d'eux pour le charger instantanément dans l'éditeur.",
        anchor: "Vos modèles",
      },
      "step4-continue": {
        title: "Encore une étape",
        body: "Vous avez le qui et le quoi. L'étape 5 ne concerne plus que le quand.",
        anchor: "Enregistrer et continuer",
      },
      "step5-name": {
        title: "Donnez un nom au Flight Schedule",
        body: "Comme les audiences et modèles, les calendriers sont enregistrés et réutilisés. Un nom clair indique d'emblée les créneaux.",
        anchor: "Nom du calendrier (si nouveau)",
      },
      "step5-limit": {
        title: "Choisissez votre rythme quotidien",
        body: "30 par jour est un bon départ pour une nouvelle boîte : la limite quotidienne protège votre réputation d'expéditeur.",
        anchor: "Limite d'envoi quotidienne",
      },
      "step5-days": {
        title: "Choisissez les jours où ils travaillent",
        body: "Du lundi au vendredi est actif par défaut. Ajoutez le week-end uniquement si vos destinataires consultent leurs emails ces jours-là.",
        anchor: "Jours actifs",
      },
      "step5-hours": {
        title: "Leurs horaires, pas les vôtres",
        body: "Les plages horaires suivent le fuseau défini juste en dessous. Réglez-le sur le fuseau de vos prospects.",
        anchor: "Heures d'envoi",
      },
      "step5-presets": {
        title: "Vos Flight Schedules enregistrés",
        body: "Cliquez sur un calendrier existant pour le réutiliser tel quel, ou modifiez les champs pour créer une nouvelle copie.",
        anchor: "Vos Flight Schedules",
      },
      "step5-volume": {
        title: "Durée estimée de votre liste",
        body: "Multiplie votre limite quotidienne par les jours actifs du mois pour estimer la cadence mensuelle face à la taille d'audience.",
        anchor: "Volume mensuel est.",
      },
      "step5-continue": {
        title: "Le calendrier donne le rythme",
        body: "Enregistrer et continuer attache ce Flight Schedule et vous amène à l'étape 6 Take-off pour la vérification finale.",
        anchor: "Enregistrer et continuer",
      },
      "step6-review": {
        title: "Un dernier coup d'œil",
        body: "Tous vos réglages sur un seul écran. Cliquez sur n'importe quelle carte pour ajuster son étape avant le Take-off.",
        anchor: "Vérifiez votre copilot",
      },
      "step6-actions": {
        title: "Trois boutons, un seul envoie",
        body: "Envoyer un e-mail de test place un aperçu dans votre boîte. Enregistrer comme brouillon garde tout pour plus tard. Lancer le copilot démarre les envois (pause possible à tout moment).",
        anchor: "Lancer le copilot",
      },
      "live-done": {
        title: "Votre copilot est en ligne",
        body: "Il commencera à envoyer des emails selon votre Flight Schedule. Vous pouvez le mettre en pause ou le modifier à tout moment depuis le tableau de bord.",
        anchor: "Copilot lancé",
      },
      "live-test-copy": {
        title: "Les e-mails de test sont en mode test uniquement",
        body: "Tout e-mail de test que vous envoyez va uniquement dans votre boîte connectée. Il n'atteint jamais les prospects.",
        anchor: "Avis e-mail de test",
      },
      "dep-table": {
        title: "Votre tableau de départ",
        body: "Chaque copilot que vous lancez apparaît ici avec son statut en direct, ses réponses et ses métriques d'envoi. Cliquez sur une ligne pour approfondir.",
        anchor: "Tableau de départ",
      },
      "dep-actions-menu": {
        title: "Actions rapides par copilot",
        body: "Ouvrez le menu pour mettre en pause, modifier, voir les réponses ou dupliquer n'importe quel copilot sans quitter cette page.",
        anchor: "Menu d'actions",
      },
      "dep-replies": {
        title: "Les réponses arrivent ici",
        body: "Quand les prospects répondent, leurs emails apparaissent dans cette vue pour que vous puissiez répondre vite sans changer d'outil.",
        anchor: "Section réponses",
      },
      "dash2-emails-sent": {
        title: "Total des emails envoyés",
        body: "Combien d'emails vos copilots ont livrés depuis le lancement. Se met à jour en temps réel au fil des envois.",
        anchor: "KPI emails envoyés",
      },
      "dash2-replies": {
        title: "Total des réponses reçues",
        body: "Nombre de réponses de prospects sur tous les copilots actifs. Un bon indicateur de la pertinence de votre messaging.",
        anchor: "KPI réponses",
      },
      "dash2-reply-rate": {
        title: "Taux de réponse",
        body: "Réponses divisées par emails envoyés. Au-dessus de 5 % c'est fort pour du cold outreach ; utilisez-le pour comparer vos templates.",
        anchor: "KPI taux de réponse",
      },
      "dash2-copilots": {
        title: "Copilots actifs",
        body: "Nombre de copilots actuellement en ligne et qui envoient. Les copilots en pause ou en brouillon ne sont pas comptés ici.",
        anchor: "KPI copilots",
      },
      "dash2-performance": {
        title: "Performance dans le temps",
        body: "Un graphique roulant d'envois, d'ouvertures et de réponses pour repérer les tendances et corréler les changements de templates ou plannings.",
        anchor: "Graphique performance",
      },
      "dash2-w-cop": {
        title: "Vos copilots en un coup d'œil",
        body: "Liste rapide des copilots en ligne et en brouillon. Cliquez sur une ligne pour ouvrir sa vue de départ complète.",
        anchor: "Carte copilots",
      },
      "dash2-w-dep": {
        title: "Raccourci vers le départ",
        body: "Un clic ouvre la page de départ complète avec les réponses, le statut et les métriques par copilot.",
        anchor: "Carte départ",
      },
      "dash2-quick-start": {
        title: "Construire un autre copilot",
        body: "Lance l'assistant en six étapes depuis le début. Vos audiences, modèles et plannings enregistrés sont prêts à être réutilisés.",
        anchor: "Démarrage rapide",
      },
      "dash2-plan": {
        title: "Votre plan actuel",
        body: "Affiche votre niveau d'abonnement, votre quota d'emails et les options de mise à niveau. Les limites sont appliquées au moment de l'envoi.",
        anchor: "Barre de plan",
      },
      "relaunch-note": {
        title: "Modifier arrête les envois",
        body: "Ouvrir un copilot actif le met automatiquement en pause pendant l'édition pour que rien de demi-fini ne parte.",
        anchor: "La modification met ce copilot en pause jusqu'à ce que vous le relanciez.",
      },
      "relaunch-btn": {
        title: "Cliquez pour reprendre les envois",
        body: "Quand vos modifications sont prêtes, appuyez sur Relancer le copilot pour le remettre en vol. L'envoi reprend au prochain créneau du planning.",
        anchor: "Relancer le copilot",
      },
    },
  },
};

export function getTourTranslations(locale: string): TourLocaleBundle {
  if (locale in TOUR_TRANSLATIONS) {
    return TOUR_TRANSLATIONS[locale as TourLocale];
  }
  return TOUR_TRANSLATIONS.en;
}