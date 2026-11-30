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
      results: "Your results",
      after: "After take-off",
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
      "dash-sent": {
        title: "What actually went out",
        body: "Emails Sent counts what left your connected addresses across your copilots. Follow-ups are included, so the total climbs faster than the number of companies reached.",
        anchor: "Emails Sent",
      },
      "dash-replies": {
        title: "The one that matters",
        body: "People who wrote back. A reply means a real person read your email and decided to answer.",
        anchor: "Replies",
      },
      "dash-reply-rate": {
        title: "Which campaign is working",
        body: "The share of prospects who replied. It lets you compare one copilot with another, or two versions of an email, to see which one landed.",
        anchor: "Reply Rate",
      },
      "dash-copilots-kpi": {
        title: "How many are running",
        body: "All your copilots, drafts included. View all opens your list where each campaign shows its current status.",
        anchor: "Copilots",
      },
      "dash-performance": {
        title: "Did the change work",
        body: "Track Emails Sent and Replies side by side. Use the selector on the right to switch between 7, 14, and 30 days and see whether edits moved the needle.",
        anchor: "Performance",
      },
      "dash-copilots-card": {
        title: "What is running",
        body: "Your recent copilots with sent counts and status badges. A paused copilot sends nothing until you launch it again.",
        anchor: "Copilots",
      },
      "dash-departure-card": {
        title: "Who got it",
        body: "The latest companies contacted, newest first, along with delivery status. View all opens the full Departure page.",
        anchor: "Departure",
      },
      "dash-quick-start": {
        title: "Build the pieces on their own",
        body: "Create an email account, audience, template, or schedule from here anytime and attach it to any copilot. Next, let's see where every sent email lands.",
        anchor: "Quick start",
      },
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
      "step6-relaunch": {
        title: "Editing pauses live sending",
        body: "Opening an active or running copilot pauses sending while you edit so half-finished changes never go out. Click Re-launch Copilot when ready to fly again.",
        anchor: "Editing pauses this copilot until you launch it again.",
      },
      "launched-summary": {
        title: "Your copilot is live",
        body: "Congratulations! Your copilot has taken off. Here you can see a summary of when first emails leave and which mailbox will send them.",
        anchor: "Copilot launched",
      },
      "launched-stats": {
        title: "Launch parameters at a glance",
        body: "Review status, queued target companies, daily send pace, and active sending days for this copilot.",
        anchor: "Launch metrics",
      },
      "launched-departure-btn": {
        title: "Follow every sent email",
        body: "Click View Departure to see real-time delivery, contacts, and response logs for this copilot.",
        anchor: "View Departure",
      },
      "dep-table": {
        title: "Who got what, and when",
        body: "This is where you come to see who has been contacted. Sent means it left, New is still queued, Failed means it did not go through, and Excluded means you set that company aside yourself.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "The three dots on each row",
        body: "Click them and a short menu opens. Exclude takes that company out of the campaign and stops any follow-up to it. Export downloads the row so you can hand it to your CRM.",
        anchor: "Actions menu",
      },
      "dep-replies": {
        title: "This part is yours",
        body: "The copilot starts conversations. It never answers them. Replies arrive in your inbox and you take over from there.",
        anchor: "Replies",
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
      results: "Vos résultats",
      after: "Après le décollage",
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
      "dash-sent": {
        title: "Ce qui est réellement parti",
        body: "E-mails envoyés compte tout ce qui est parti de vos boîtes connectées. Les relances sont incluses : le chiffre monte donc plus vite que le nombre d'entreprises contactées.",
        anchor: "E-mails envoyés",
      },
      "dash-replies": {
        title: "Celui qui compte",
        body: "Les personnes qui ont répondu. Une réponse, c'est une vraie personne qui a lu votre e-mail et a décidé d'y répondre.",
        anchor: "Réponses",
      },
      "dash-reply-rate": {
        title: "Quelle campagne fonctionne",
        body: "La part des destinataires qui ont répondu. C'est ce qui permet de comparer un copilot à un autre ou deux variantes d'un même message.",
        anchor: "Taux de réponse",
      },
      "dash-copilots-kpi": {
        title: "Combien tournent",
        body: "Tous vos copilots, brouillons compris. Tout voir ouvre la liste détaillée avec l'état de chaque campagne.",
        anchor: "Copilots",
      },
      "dash-performance": {
        title: "Est-ce que le changement a marché",
        body: "Suivez l'évolution des envois et des réponses. Le sélecteur à droite fait passer la vue à 7, 14 ou 30 jours pour vérifier vos ajustements.",
        anchor: "Performances",
      },
      "dash-copilots-card": {
        title: "Ce qui tourne",
        body: "Chaque copilot avec son compteur et son état. Un copilot en pause n'envoie rien tant que vous ne l'avez pas relancé.",
        anchor: "Copilots",
      },
      "dash-departure-card": {
        title: "Qui l'a reçu",
        body: "Les dernières entreprises contactées, les plus récentes en haut, avec le statut d'envoi. Tout voir ouvre la page Departure complète.",
        anchor: "Departure",
      },
      "dash-quick-start": {
        title: "Créez les briques séparément",
        body: "Créez une boîte d'envoi, une cible, un modèle ou un Flight Schedule d'ici, puis rattachez-les à n'importe quel copilot. Ensuite, voyons où atterrissent les e-mails envoyés.",
        anchor: "Démarrage rapide",
      },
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
      "step6-relaunch": {
        title: "Modifier arrête les envois",
        body: "Ouvrir un copilot actif le met automatiquement en pause pendant l'édition. Cliquez sur Relancer le copilot quand vos changements sont prêts.",
        anchor: "La modification met ce copilot en pause jusqu'à ce que vous le relanciez.",
      },
      "launched-summary": {
        title: "Votre copilot est lancé",
        body: "Félicitations ! Votre copilot a décollé. Retrouvez ici le résumé du premier envoi et de la boîte d'expédition.",
        anchor: "Copilot lancé",
      },
      "launched-stats": {
        title: "Paramètres de lancement",
        body: "Vérifiez en un coup d'œil le statut, les entreprises en file d'attente, la cadence quotidienne et les jours d'activité.",
        anchor: "Métrique de lancement",
      },
      "launched-departure-btn": {
        title: "Suivez chaque e-mail envoyé",
        body: "Cliquez sur Voir Departure pour suivre en temps réel les envois, contacts et réponses de ce copilot.",
        anchor: "Voir Departure",
      },
      "dep-table": {
        title: "Qui a reçu quoi, et quand",
        body: "C'est ici qu'on vient voir qui a été contacté. « Sent » : parti. « New » : en attente. « Failed » : l'envoi n'est pas passé. « Excluded » : vous avez vous-même mis cette entreprise de côté.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "Les trois points de chaque ligne",
        body: "Cliquez dessus et un petit menu s'ouvre. « Exclude » retire cette entreprise de la campagne et stoppe toute relance vers elle. « Export » télécharge la ligne pour la passer à votre CRM.",
        anchor: "Menu d'actions",
      },
      "dep-replies": {
        title: "Cette partie est à vous",
        body: "Le copilot démarre les conversations. Il n'y répond jamais. Les réponses arrivent dans votre boîte et vous prenez le relais.",
        anchor: "Réponses",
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