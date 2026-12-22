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
        title: "Who got what, and where they stand",
        body: "This is where you see who has been contacted and where each lead stands. The copilot sets New, Sent, Replied, Skipped and Failed. Once the email is out, you or your setter pick the next step: Follow-up, Meeting booked or one of the Closed statuses. A grey Excluded label under the email means that address won't get automatic emails again. Use the status filter to tick a whole group or single statuses.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "The three dots on each row",
        body: "Click them and a short menu opens. Status sets where the lead stands, also in the cards view and on mobile. Exclude stops all automatic emails to that address. Export downloads the row so you can hand it to your CRM.",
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
        title: "Qui a reçu quoi, et où ça en est",
        body: "C'est ici qu'on voit qui a été contacté et où en est chaque lead. Le copilot met « New », « Sent », « Replied », « Skipped » et « Failed ». Une fois l'e-mail parti, vous ou votre setter choisissez l'étape suivante : « Follow-up », « Meeting booked » ou l'un des statuts « Closed ». Une étiquette grise « Excluded » sous l'adresse e-mail signifie que cette adresse ne recevra plus d'e-mails automatiques. Avec le filtre de statut, cochez un groupe entier ou des statuts précis.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "Les trois points de chaque ligne",
        body: "Cliquez dessus et un petit menu s'ouvre. « Status » indique où en est le lead, aussi en vue cartes et sur mobile. « Exclude » stoppe tous les e-mails automatiques vers cette adresse. « Export » télécharge la ligne pour la passer à votre CRM.",
        anchor: "Menu d'actions",
      },
      "dep-replies": {
        title: "Cette partie est à vous",
        body: "Le copilot démarre les conversations. Il n'y répond jamais. Les réponses arrivent dans votre boîte et vous prenez le relais.",
        anchor: "Réponses",
      },
    },
  },

  nl: {
    ui: {
      takeTour: "Producttour",
      essentials: "De basis",
      fullTour: "Volledige tour",
      next: "Volgende",
      back: "Terug",
      finish: "Klaar",
      restart: "Opnieuw",
      close: "Tour sluiten",
      stepOf: (current, total) => `${current} van ${total}`,
      beforeStart: "Voordat je begint",
      results: "Jouw resultaten",
      after: "Na de take-off",
      wizardStep: (step) => `Stap ${step} van 6`,
      kinds: {
        req: "Verplicht",
        opt: "Optioneel",
        info: "Goed om te weten",
      },
      legend: {
        req: "Verplichte stap",
        opt: "Optioneel",
        info: "Goed om te weten",
      },
    },
    steps: {
      "dash-sent": {
        title: "Wat er echt de deur uit ging",
        body: "Verzonden e-mails telt wat er vanaf je gekoppelde adressen is verstuurd, over al je copilots heen. Follow-ups tellen mee, dus het totaal stijgt sneller dan het aantal bedrijven dat je bereikt.",
        anchor: "Verzonden e-mails",
      },
      "dash-replies": {
        title: "Waar het om draait",
        body: "Mensen die terugschreven. Een antwoord betekent dat een echt persoon je mail heeft gelezen en besloot te reageren.",
        anchor: "Antwoorden",
      },
      "dash-reply-rate": {
        title: "Welke campagne werkt",
        body: "Het deel van de ontvangers dat antwoordde. Zo vergelijk je de ene copilot met de andere, of twee versies van een mail, en zie je welke aansloeg.",
        anchor: "Antwoordpercentage",
      },
      "dash-copilots-kpi": {
        title: "Hoeveel er draaien",
        body: "Al je copilots, concepten meegeteld. Bekijk alles opent je lijst, waar elke campagne haar huidige status laat zien.",
        anchor: "Copilots",
      },
      "dash-performance": {
        title: "Werkte de aanpassing",
        body: "Volg Verzonden e-mails en Antwoorden naast elkaar. Kies rechts 7, 14 of 30 dagen en zie of je aanpassingen verschil maakten.",
        anchor: "Prestaties",
      },
      "dash-copilots-card": {
        title: "Wat er draait",
        body: "Je laatste copilots met het aantal verstuurde mails en hun status. Een gepauzeerde copilot verstuurt niets tot je hem opnieuw lanceert.",
        anchor: "Copilots",
      },
      "dash-departure-card": {
        title: "Wie hem kreeg",
        body: "De laatst gemailde bedrijven, nieuwste bovenaan, met hun status. Bekijk alles opent de volledige Departure-pagina.",
        anchor: "Departure",
      },
      "dash-quick-start": {
        title: "Bouw de onderdelen los",
        body: "Maak hier op elk moment een e-mailaccount, doelgroep, template of schema aan en koppel het aan elke copilot. Hierna kijken we waar elke verstuurde mail terechtkomt.",
        anchor: "Snel starten",
      },
      "copilots-create": {
        title: "Een copilot is één campagne",
        body: "Hij bepaalt wie je mailt, wat je stuurt en wanneer. Je bouwt je eerste in zes stappen, en er gaat niets de deur uit tot je op lanceren drukt.",
        anchor: "Nieuwe copilot maken",
      },
      "copilots-workflow": {
        title: "Zes stappen, in één oogopslag",
        body: "Elke rij toont alle stappen van Instellen tot Take-off. Klik op een stap of rij om dat deel van de workflow direct te openen.",
        anchor: "Workflowstatus",
      },
      "step1-name": {
        title: "Deze naam is alleen voor jou",
        body: "Hij staat alleen in je eigen dashboard. Niemand die je mailt ziet hem, dus kies iets dat je over drie maanden nog herkent.",
        anchor: "Naam copilot",
      },
      "step1-desc": {
        title: "Eén regel is genoeg",
        body: "Optioneel. Handig voor later, als er meerdere copilots draaien en je wilt weten waar deze ook alweer over ging.",
        anchor: "Omschrijving",
      },
      "step1-goal": {
        title: "Zet er een getal op",
        body: "„20 afspraken per maand” kun je later controleren. „Meer leads” niet.",
        anchor: "Doel",
      },
      "step1-summary": {
        title: "Dit paneel loopt met je mee",
        body: "Het werkt zich bij terwijl je de stappen invult, zodat je altijd ziet waar je bent. Alles blijft later aan te passen.",
        anchor: "Samenvatting copilot",
      },
      "step1-continue": {
        title: "Opslaan terwijl je bezig bent",
        body: "Opslaan en verder brengt je naar stap 2 en bewaart wat je hebt ingevuld. Via de stappen bovenaan ga je altijd terug naar een eerdere stap.",
        anchor: "Opslaan en verder",
      },
      "step2-oauth": {
        title: "Gmail of Outlook, met één klik",
        body: "Kies de provider van je adres en log in zoals je gewend bent. Emailcopilot ziet en bewaart je wachtwoord nooit.",
        anchor: "Aanbevolen",
      },
      "step2-smtp": {
        title: "Elk ander adres",
        body: "Staat je e-mail ergens anders, koppel hem dan hier met de SMTP/IMAP-gegevens van je provider. Daarna werkt alles hetzelfde.",
        anchor: "Andere e-mailprovider koppelen",
      },
      "step2-why": {
        title: "Antwoorden komen direct bij jou",
        body: "Je mails gaan vanaf je eigen adres, dus antwoorden komen in je gewone inbox. Geen nieuwe mailbox om bij te houden, niets te installeren.",
        anchor: "4. Antwoorden blijven in je inbox",
      },
      "step2-saved": {
        title: "Gebruik gekoppelde inboxen opnieuw",
        body: "Elke mailbox die je koppelt blijft hier staan. Klik erop om te kiezen vanaf welke inbox deze copilot verstuurt.",
        anchor: "Gekoppelde accounts",
      },
      "step2-continue": {
        title: "Bewust grijs",
        body: "De knop werkt zodra er een account is gekozen of gekoppeld. Zonder verzendadres heeft een copilot niets om vanaf te versturen.",
        anchor: "Opslaan en verder",
      },
      "step3-industry": {
        title: "Eén branche per doelgroep",
        body: "Kies de branche die je wilt bereiken. Dit is het enige veld dat je moet invullen. Voor een tweede branche maak je een nieuwe doelgroep.",
        anchor: "Branche",
      },
      "step3-country": {
        title: "Kies je landen",
        body: "Kies de landen waar je doelbedrijven zitten. Je kunt meer landen toevoegen om meerdere markten met één doelgroep te bereiken.",
        anchor: "Land",
      },
      "step3-city": {
        title: "Verfijn op stad (optioneel)",
        body: "Laat deze schakelaar uit om in alle steden van de gekozen landen te zoeken, of zet hem aan om precieze steden te kiezen.",
        anchor: "Stad",
      },
      "step3-size": {
        title: "Let op dit aantal",
        body: "De zijbalk toont het aantal gevonden bedrijven zodra er is gezocht, met vijf groottes van Limited tot Massive, zodat je weet hoe snel je lijst op is.",
        anchor: "Geschatte grootte",
      },
      "step3-saved": {
        title: "Je opgeslagen doelgroepen",
        body: "Elke doelgroep die je maakt blijft hier bewaard. Klik op een kaart om hem voor een andere copilot te gebruiken, zonder de filters opnieuw in te stellen.",
        anchor: "Jouw doelgroep",
      },
      "step3-continue": {
        title: "Opslaan om te koppelen",
        body: "Opslaan en verder bewaart de filters of de gekozen kaart en koppelt de doelgroep aan deze copilot.",
        anchor: "Opslaan en verder",
      },
      "step4-name": {
        title: "Noem hem naar het aanbod",
        body: "Niet alleen naar de campagne. Zo kan dezelfde template voor meerdere copilots werken en blijft hij herbruikbaar.",
        anchor: "Naam template",
      },
      "step4-steps": {
        title: "Schrijf je eerste mail",
        body: "Dit is je eerste stap. Schrijf hier de openingsmail, zodat elke lead een duidelijk en persoonlijk eerste bericht krijgt.",
        anchor: "Stappen",
      },
      "step4-subject": {
        title: "Kort wint van slim",
        body: "Een paar woorden, onder de 50 tekens, werkt het best, want telefoons korten langere onderwerpen af. Met {{companyName}} leest de mail als een echt persoonlijk bericht.",
        anchor: "Onderwerpregel",
      },
      "step4-body": {
        title: "Ongeveer 100 woorden",
        body: "Twee of drie korte alinea's: één idee, één vraag, één makkelijke manier om te antwoorden. Korte koude mails worden tot het eind gelezen en krijgen meer antwoorden.",
        anchor: "E-mailtekst",
      },
      "step4-variables": {
        title: "Variabelen vullen zichzelf in",
        body: "Klik op een variabele om hem in je onderwerp of tekst te zetten. Vlak voor het versturen wordt elke tag vervangen door de echte bedrijfs- en afzendergegevens.",
        anchor: "Variabelen",
      },
      "step4-test": {
        title: "Zie hem voordat zij hem zien",
        body: "Deze knop stuurt de mail naar je gekoppelde inbox, zodat je de opmaak en ingevulde variabelen kunt controleren voordat iemand anders hem krijgt.",
        anchor: "Testmail versturen",
      },
      "step4-toast": {
        title: "Testmail verstuurd",
        body: "De testmail is naar je gekoppelde inbox gestuurd. Dit is testmodus: hij gaat alleen naar jou, niet naar je leads.",
        anchor: "Bevestiging testmail",
      },
      "step4-saved": {
        title: "Je opgeslagen templates",
        body: "Hier staan je opgeslagen templates met een voorbeeld van het onderwerp. Klik op een kaart om hem in de editor te laden en met één klik te hergebruiken.",
        anchor: "Jouw templates",
      },
      "step4-continue": {
        title: "Nog één stap",
        body: "Je weet nu wie je mailt en wat je stuurt. Stap 5 gaat alleen over wanneer de mails de deur uit gaan.",
        anchor: "Opslaan en verder",
      },
      "step5-name": {
        title: "Geef het schema een naam",
        body: "Net als doelgroepen en templates worden schema's opgeslagen en hergebruikt. Een duidelijke naam, zoals Werkdagen 's ochtends, laat meteen zien wat het doet.",
        anchor: "Naam schema (bij nieuw schema)",
      },
      "step5-limit": {
        title: "Bepaal je tempo per dag",
        body: "30 per dag is een rustig begin voor een nieuwere inbox, en je kunt het later verhogen. De daglimiet beschermt je reputatie als afzender.",
        anchor: "Dagelijkse verzendlimiet",
      },
      "step5-days": {
        title: "Kies de werkdagen",
        body: "Maandag tot en met vrijdag staan standaard aan. Voeg zaterdag of zondag alleen toe als de bedrijven die je mailt in het weekend hun mail lezen.",
        anchor: "Actieve dagen",
      },
      "step5-hours": {
        title: "Hun tijden, niet de jouwe",
        body: "De verzendtijden gelden in de tijdzone die je hieronder kiest. Stem de tijdzone en kantooruren af op je leads.",
        anchor: "Verzendtijden",
      },
      "step5-presets": {
        title: "Je opgeslagen schema's",
        body: "Gebruik een bestaand Flight Schedule met één klik, of pas de velden hierboven aan om een nieuwe kopie op te slaan zonder schema's van andere copilots te veranderen.",
        anchor: "Jouw flight schedules",
      },
      "step5-volume": {
        title: "Hoe lang je lijst meegaat",
        body: "Vermenigvuldigt je daglimiet met het aantal actieve dagen per maand om je maandvolume te schatten. Vergelijk het met de grootte van je doelgroep.",
        anchor: "Geschat maandvolume",
      },
      "step5-continue": {
        title: "Het schema bepaalt het tempo",
        body: "Opslaan en verder koppelt dit Flight Schedule en gaat naar stap 6, Take-off, zodat je alles kunt nakijken voordat er iets wordt verstuurd.",
        anchor: "Opslaan en verder",
      },
      "step6-review": {
        title: "Nog één keer kijken",
        body: "Al je keuzes op één scherm. Klik op een kaart als je vóór de Take-off nog iets wilt aanpassen.",
        anchor: "Controleer je copilot",
      },
      "step6-actions": {
        title: "Drie knoppen, alleen lanceren verstuurt",
        body: "Testmail versturen zet een voorbeeld in je inbox. Opslaan als concept bewaart alles veilig. Copilot lanceren begint met versturen, en je kunt altijd pauzeren.",
        anchor: "Copilot lanceren",
      },
      "step6-relaunch": {
        title: "Bewerken pauzeert het versturen",
        body: "Open je een actieve of lopende copilot, dan pauzeert hij terwijl je bewerkt, zodat half afgemaakte wijzigingen nooit worden verstuurd. Klik op Copilot opnieuw lanceren als je klaar bent.",
        anchor: "Bewerken pauzeert deze copilot tot je hem opnieuw lanceert.",
      },
      "launched-summary": {
        title: "Je copilot is live",
        body: "Gefeliciteerd! Je copilot is opgestegen. Hier zie je wanneer de eerste mails vertrekken en vanaf welke mailbox.",
        anchor: "Copilot gelanceerd",
      },
      "launched-stats": {
        title: "De lancering in één oogopslag",
        body: "Bekijk de status, de bedrijven in de wachtrij, het tempo per dag en de actieve verzenddagen van deze copilot.",
        anchor: "Lanceergegevens",
      },
      "launched-departure-btn": {
        title: "Volg elke verstuurde mail",
        body: "Klik op Bekijk Departure om de verzending, contacten en antwoorden van deze copilot live te zien.",
        anchor: "Bekijk Departure",
      },
      "dep-table": {
        title: "Wie kreeg wat, en hoe staat het ervoor",
        body: "Hier zie je wie er gemaild is en hoe het met elke lead staat. De copilot zet New, Sent, Replied, Skipped en Failed. Is de mail verstuurd, dan kies jij of je setter de volgende stap: Follow-up, Meeting booked of een van de Closed-statussen. Staat er een grijs label Excluded onder het e-mailadres, dan krijgt dat adres geen automatische mails meer. Met het statusfilter vink je een hele groep of losse statussen aan.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "De drie puntjes op elke rij",
        body: "Klik erop en er opent een kort menu. Met Status geef je aan hoe het met de lead staat, ook in de kaartweergave en op mobiel. Uitsluiten stopt alle automatische mails naar dat adres. Exporteren downloadt de rij, zodat je hem in je CRM kunt zetten.",
        anchor: "Actiemenu",
      },
      "dep-replies": {
        title: "Dit deel is aan jou",
        body: "De copilot begint gesprekken. Hij beantwoordt ze nooit. Antwoorden komen in je eigen inbox en daar neem jij het over.",
        anchor: "Antwoorden",
      },
    },
  },

  de: {
    ui: {
      takeTour: "Produkttour",
      essentials: "Das Wichtigste",
      fullTour: "Komplette Tour",
      next: "Weiter",
      back: "Zurück",
      finish: "Fertig",
      restart: "Neu starten",
      close: "Tour schließen",
      stepOf: (current, total) => `${current} von ${total}`,
      beforeStart: "Bevor du startest",
      results: "Deine Ergebnisse",
      after: "Nach dem Take-off",
      wizardStep: (step) => `Schritt ${step} von 6`,
      kinds: {
        req: "Pflicht",
        opt: "Optional",
        info: "Gut zu wissen",
      },
      legend: {
        req: "Pflichtschritt",
        opt: "Optional",
        info: "Gut zu wissen",
      },
    },
    steps: {
      "dash-sent": {
        title: "Was wirklich rausging",
        body: "Gesendete E-Mails zählt, was über alle deine Copilots von deinen verbundenen Adressen verschickt wurde. Follow-ups zählen mit, deshalb steigt die Zahl schneller als die Zahl der erreichten Firmen.",
        anchor: "Gesendete E-Mails",
      },
      "dash-replies": {
        title: "Die Zahl, die zählt",
        body: "Menschen, die zurückgeschrieben haben. Eine Antwort heißt: Ein echter Mensch hat deine E-Mail gelesen und sich entschieden zu antworten.",
        anchor: "Antworten",
      },
      "dash-reply-rate": {
        title: "Welche Kampagne funktioniert",
        body: "Der Anteil der Empfänger, die geantwortet haben. So vergleichst du einen Copilot mit einem anderen oder zwei Versionen einer E-Mail und siehst, welche ankommt.",
        anchor: "Antwortrate",
      },
      "dash-copilots-kpi": {
        title: "Wie viele laufen",
        body: "Alle deine Copilots, Entwürfe eingeschlossen. Alle ansehen öffnet deine Liste, in der jede Kampagne ihren aktuellen Status zeigt.",
        anchor: "Copilots",
      },
      "dash-performance": {
        title: "Hat die Änderung gewirkt",
        body: "Verfolge Gesendete E-Mails und Antworten nebeneinander. Wähle rechts 7, 14 oder 30 Tage und sieh, ob deine Änderungen etwas bewirkt haben.",
        anchor: "Leistung",
      },
      "dash-copilots-card": {
        title: "Was gerade läuft",
        body: "Deine letzten Copilots mit Anzahl gesendeter E-Mails und Status. Ein pausierter Copilot sendet nichts, bis du ihn erneut startest.",
        anchor: "Copilots",
      },
      "dash-departure-card": {
        title: "Wer sie bekommen hat",
        body: "Die zuletzt kontaktierten Firmen, neueste zuerst, mit ihrem Status. Alle ansehen öffnet die komplette Departure-Seite.",
        anchor: "Departure",
      },
      "dash-quick-start": {
        title: "Bausteine einzeln anlegen",
        body: "Lege hier jederzeit ein E-Mail-Konto, eine Zielgruppe, eine Vorlage oder einen Zeitplan an und verbinde sie mit jedem Copilot. Als Nächstes schauen wir, wo jede gesendete E-Mail landet.",
        anchor: "Schnellstart",
      },
      "copilots-create": {
        title: "Ein Copilot ist eine Kampagne",
        body: "Er legt fest, wen du anschreibst, was du sendest und wann. Deinen ersten baust du in sechs Schritten, und nichts geht raus, bis du auf Starten drückst.",
        anchor: "Neuen Copilot erstellen",
      },
      "copilots-workflow": {
        title: "Sechs Schritte auf einen Blick",
        body: "Jede Zeile zeigt alle Schritte von der Einrichtung bis zum Take-off. Klicke auf einen Schritt oder eine Zeile, um diesen Teil direkt zu öffnen.",
        anchor: "Workflow-Status",
      },
      "step1-name": {
        title: "Dieser Name ist nur für dich",
        body: "Er erscheint nur in deinem eigenen Dashboard. Niemand, den du anschreibst, sieht ihn, also wähle etwas, das du in drei Monaten noch wiedererkennst.",
        anchor: "Name des Copilots",
      },
      "step1-desc": {
        title: "Eine Zeile reicht",
        body: "Optional. Praktisch für später, wenn mehrere Copilots laufen und du wissen willst, worum es bei diesem ging.",
        anchor: "Beschreibung",
      },
      "step1-goal": {
        title: "Gib ihm eine Zahl",
        body: "„20 Termine pro Monat“ kannst du später überprüfen. „Mehr Leads“ nicht.",
        anchor: "Ziel",
      },
      "step1-summary": {
        title: "Dieses Feld begleitet dich",
        body: "Es aktualisiert sich, während du die Schritte ausfüllst, damit du immer siehst, wo du bist. Alles bleibt später änderbar.",
        anchor: "Copilot-Übersicht",
      },
      "step1-continue": {
        title: "Speichern unterwegs",
        body: "Speichern und weiter bringt dich zu Schritt 2 und behält deine Eingaben. Über die Schritte oben kommst du jederzeit zurück.",
        anchor: "Speichern und weiter",
      },
      "step2-oauth": {
        title: "Gmail oder Outlook, mit einem Klick",
        body: "Wähle den Anbieter deiner Adresse und melde dich wie gewohnt an. Emailcopilot sieht und speichert dein Passwort nie.",
        anchor: "Empfohlen",
      },
      "step2-smtp": {
        title: "Jede andere Adresse",
        body: "Liegt deine E-Mail woanders, verbinde sie hier mit den SMTP/IMAP-Daten deines Anbieters. Danach funktioniert alles gleich.",
        anchor: "Anderen E-Mail-Anbieter verbinden",
      },
      "step2-why": {
        title: "Antworten kommen direkt zu dir",
        body: "Deine E-Mails gehen von deiner eigenen Adresse raus, also landen Antworten in deinem gewohnten Postfach. Kein neues Postfach, nichts zu installieren.",
        anchor: "4. Antworten bleiben in deinem Postfach",
      },
      "step2-saved": {
        title: "Verbundene Postfächer wiederverwenden",
        body: "Jedes Postfach, das du verbindest, bleibt hier verfügbar. Klicke darauf, um zu wählen, von welchem dieser Copilot sendet.",
        anchor: "Verbundene Konten",
      },
      "step2-continue": {
        title: "Absichtlich ausgegraut",
        body: "Der Button wird aktiv, sobald ein Konto gewählt oder verbunden ist. Ohne Absenderadresse kann ein Copilot nichts senden.",
        anchor: "Speichern und weiter",
      },
      "step3-industry": {
        title: "Eine Branche pro Zielgruppe",
        body: "Wähle die Branche, die du erreichen willst. Das ist das einzige Pflichtfeld. Für eine zweite Branche legst du eine neue Zielgruppe an.",
        anchor: "Branche",
      },
      "step3-country": {
        title: "Wähle deine Länder",
        body: "Wähle die Länder, in denen deine Zielfirmen sitzen. Du kannst mehrere Länder hinzufügen, um mit einer Zielgruppe mehrere Märkte zu erreichen.",
        anchor: "Land",
      },
      "step3-city": {
        title: "Nach Stadt eingrenzen (optional)",
        body: "Lass den Schalter aus, um in allen Städten der gewählten Länder zu suchen, oder schalte ihn ein, um bestimmte Städte zu wählen.",
        anchor: "Stadt",
      },
      "step3-size": {
        title: "Behalte diese Zahl im Blick",
        body: "Die Seitenleiste zeigt die gefundenen Firmen, sobald gesucht wurde, mit fünf Größen von Limited bis Massive, damit du weißt, wie schnell deine Liste aufgebraucht ist.",
        anchor: "Geschätzte Größe",
      },
      "step3-saved": {
        title: "Deine gespeicherten Zielgruppen",
        body: "Jede Zielgruppe, die du anlegst, bleibt hier gespeichert. Klicke auf eine Karte, um sie für einen anderen Copilot zu nutzen, ohne die Filter neu einzustellen.",
        anchor: "Deine Zielgruppe",
      },
      "step3-continue": {
        title: "Speichern zum Verknüpfen",
        body: "Speichern und weiter sichert die Filter oder die gewählte Karte und verknüpft die Zielgruppe mit diesem Copilot.",
        anchor: "Speichern und weiter",
      },
      "step4-name": {
        title: "Benenne sie nach dem Angebot",
        body: "Nicht nur nach der Kampagne. So kann dieselbe Vorlage für mehrere Copilots dienen und bleibt wiederverwendbar.",
        anchor: "Vorlagenname",
      },
      "step4-steps": {
        title: "Schreib deine erste E-Mail",
        body: "Das ist dein erster Schritt. Schreib hier die Eröffnungsmail, damit jeder Lead eine klare, persönliche erste Nachricht bekommt.",
        anchor: "Schritte",
      },
      "step4-subject": {
        title: "Kurz schlägt clever",
        body: "Ein paar Wörter unter 50 Zeichen funktionieren am besten, weil Handys längere Betreffs abschneiden. Mit {{companyName}} wirkt die E-Mail wie eine echte persönliche Nachricht.",
        anchor: "Betreffzeile",
      },
      "step4-body": {
        title: "Rund 100 Wörter",
        body: "Zwei oder drei kurze Absätze: eine Idee, eine Frage, eine einfache Möglichkeit zu antworten. Kurze Kaltakquise-Mails werden bis zum Ende gelesen und bekommen mehr Antworten.",
        anchor: "E-Mail-Text",
      },
      "step4-variables": {
        title: "Variablen füllen sich selbst aus",
        body: "Klicke auf eine Variable, um sie in Betreff oder Text einzufügen. Kurz vor dem Versand wird jeder Platzhalter durch die echten Firmen- und Absenderdaten ersetzt.",
        anchor: "Variablen",
      },
      "step4-test": {
        title: "Sieh sie, bevor sie es tun",
        body: "Dieser Button schickt die fertige E-Mail an dein verbundenes Postfach, damit du Formatierung und Variablen prüfen kannst, bevor jemand anderes sie bekommt.",
        anchor: "Test-E-Mail senden",
      },
      "step4-toast": {
        title: "Test-E-Mail gesendet",
        body: "Die Test-E-Mail wurde an dein verbundenes Postfach geschickt. Das ist der Testmodus: Sie geht nur an dich, nicht an deine Leads.",
        anchor: "Bestätigung der Test-E-Mail",
      },
      "step4-saved": {
        title: "Deine gespeicherten Vorlagen",
        body: "Hier liegen deine gespeicherten Vorlagen mit einer Vorschau des Betreffs. Klicke auf eine Karte, um sie in den Editor zu laden und mit einem Klick wiederzuverwenden.",
        anchor: "Deine Vorlagen",
      },
      "step4-continue": {
        title: "Noch ein Schritt",
        body: "Du weißt jetzt, wen du anschreibst und was du sendest. In Schritt 5 geht es nur darum, wann die E-Mails rausgehen.",
        anchor: "Speichern und weiter",
      },
      "step5-name": {
        title: "Gib dem Zeitplan einen Namen",
        body: "Wie Zielgruppen und Vorlagen werden Zeitpläne gespeichert und wiederverwendet. Ein klarer Name wie Werktags morgens zeigt sofort, was er tut.",
        anchor: "Name des Zeitplans (bei neuem Zeitplan)",
      },
      "step5-limit": {
        title: "Lege dein Tagestempo fest",
        body: "30 pro Tag sind ein ruhiger Start für ein neueres Postfach, später kannst du erhöhen. Das Tageslimit schützt deinen Ruf als Absender.",
        anchor: "Tägliches Versandlimit",
      },
      "step5-days": {
        title: "Wähle die Arbeitstage",
        body: "Montag bis Freitag sind standardmäßig aktiv. Füge Samstag oder Sonntag nur hinzu, wenn deine Zielfirmen am Wochenende E-Mails lesen.",
        anchor: "Aktive Tage",
      },
      "step5-hours": {
        title: "Ihre Zeiten, nicht deine",
        body: "Die Versandzeiten gelten in der Zeitzone, die du darunter wählst. Passe Zeitzone und Geschäftszeiten an deine Leads an.",
        anchor: "Versandzeiten",
      },
      "step5-presets": {
        title: "Deine gespeicherten Zeitpläne",
        body: "Nutze einen bestehenden Flight Schedule mit einem Klick, oder ändere die Felder oben, um eine neue Kopie zu speichern, ohne die Zeitpläne anderer Copilots zu ändern.",
        anchor: "Deine Flight Schedules",
      },
      "step5-volume": {
        title: "Wie lange deine Liste reicht",
        body: "Multipliziert dein Tageslimit mit den aktiven Tagen pro Monat und schätzt so dein Monatsvolumen. Vergleiche es mit der Größe deiner Zielgruppe.",
        anchor: "Geschätztes Monatsvolumen",
      },
      "step5-continue": {
        title: "Der Zeitplan bestimmt das Tempo",
        body: "Speichern und weiter verknüpft diesen Flight Schedule und führt zu Schritt 6, Take-off, damit du alles prüfen kannst, bevor etwas gesendet wird.",
        anchor: "Speichern und weiter",
      },
      "step6-review": {
        title: "Ein letzter Blick",
        body: "Alle Entscheidungen auf einem Bildschirm. Klicke auf eine Karte, wenn du vor dem Take-off noch etwas ändern willst.",
        anchor: "Überprüfe deinen Copilot",
      },
      "step6-actions": {
        title: "Drei Buttons, nur Starten sendet",
        body: "Test-E-Mail senden legt eine Vorschau in dein Postfach. Als Entwurf speichern sichert alles. Copilot starten beginnt mit dem Versand, und du kannst jederzeit pausieren.",
        anchor: "Copilot starten",
      },
      "step6-relaunch": {
        title: "Bearbeiten pausiert den Versand",
        body: "Öffnest du einen aktiven oder laufenden Copilot, pausiert er während der Bearbeitung, damit halbfertige Änderungen nie rausgehen. Klicke auf Copilot erneut starten, wenn du fertig bist.",
        anchor: "Beim Bearbeiten wird dieser Copilot pausiert, bis du ihn erneut startest.",
      },
      "launched-summary": {
        title: "Dein Copilot ist live",
        body: "Glückwunsch! Dein Copilot ist gestartet. Hier siehst du, wann die ersten E-Mails rausgehen und von welchem Postfach.",
        anchor: "Copilot gestartet",
      },
      "launched-stats": {
        title: "Der Start auf einen Blick",
        body: "Sieh dir Status, Firmen in der Warteschlange, Tagestempo und aktive Versandtage dieses Copilots an.",
        anchor: "Startdaten",
      },
      "launched-departure-btn": {
        title: "Verfolge jede gesendete E-Mail",
        body: "Klicke auf Departure ansehen, um Versand, Kontakte und Antworten dieses Copilots live zu sehen.",
        anchor: "Departure ansehen",
      },
      "dep-table": {
        title: "Wer was bekam und wo es steht",
        body: "Hier siehst du, wer angeschrieben wurde und wie es um jeden Lead steht. Der Copilot setzt New, Sent, Replied, Skipped und Failed. Ist die E-Mail raus, wählst du oder dein Setter den nächsten Schritt: Follow-up, Meeting booked oder einen der Closed-Status. Ein graues Label Excluded unter der E-Mail-Adresse heißt, dass diese Adresse keine automatischen E-Mails mehr bekommt. Mit dem Statusfilter hakst du eine ganze Gruppe oder einzelne Status an.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "Die drei Punkte in jeder Zeile",
        body: "Klicke darauf und ein kurzes Menü öffnet sich. Mit Status legst du fest, wo der Lead steht, auch in der Kartenansicht und mobil. Ausschließen stoppt alle automatischen E-Mails an diese Adresse. Exportieren lädt die Zeile herunter, damit du sie in dein CRM übernehmen kannst.",
        anchor: "Aktionsmenü",
      },
      "dep-replies": {
        title: "Dieser Teil gehört dir",
        body: "Der Copilot beginnt Gespräche. Er beantwortet sie nie. Antworten kommen in dein Postfach und von dort übernimmst du.",
        anchor: "Antworten",
      },
    },
  },

  es: {
    ui: {
      takeTour: "Tour del producto",
      essentials: "Lo esencial",
      fullTour: "Tour completo",
      next: "Siguiente",
      back: "Atrás",
      finish: "Terminar",
      restart: "Reiniciar",
      close: "Cerrar tour",
      stepOf: (current, total) => `${current} de ${total}`,
      beforeStart: "Antes de empezar",
      results: "Tus resultados",
      after: "Después del take-off",
      wizardStep: (step) => `Paso ${step} de 6`,
      kinds: {
        req: "Obligatorio",
        opt: "Opcional",
        info: "Bueno saberlo",
      },
      legend: {
        req: "Paso obligatorio",
        opt: "Opcional",
        info: "Bueno saberlo",
      },
    },
    steps: {
      "dash-sent": {
        title: "Lo que realmente salió",
        body: "Correos enviados cuenta lo que salió de tus direcciones conectadas en todos tus copilots. Los follow-ups cuentan, así que el total sube más rápido que el número de empresas alcanzadas.",
        anchor: "Correos enviados",
      },
      "dash-replies": {
        title: "La que importa",
        body: "Personas que respondieron. Una respuesta significa que una persona real leyó tu correo y decidió contestar.",
        anchor: "Respuestas",
      },
      "dash-reply-rate": {
        title: "Qué campaña funciona",
        body: "El porcentaje de destinatarios que respondió. Te permite comparar un copilot con otro, o dos versiones de un correo, y ver cuál funcionó.",
        anchor: "Tasa de respuesta",
      },
      "dash-copilots-kpi": {
        title: "Cuántos están en marcha",
        body: "Todos tus copilots, borradores incluidos. Ver todo abre tu lista, donde cada campaña muestra su estado actual.",
        anchor: "Copilots",
      },
      "dash-performance": {
        title: "¿Funcionó el cambio?",
        body: "Sigue Correos enviados y Respuestas uno al lado del otro. Elige 7, 14 o 30 días a la derecha y mira si tus cambios marcaron la diferencia.",
        anchor: "Rendimiento",
      },
      "dash-copilots-card": {
        title: "Lo que está en marcha",
        body: "Tus últimos copilots con los correos enviados y su estado. Un copilot en pausa no envía nada hasta que lo vuelvas a lanzar.",
        anchor: "Copilots",
      },
      "dash-departure-card": {
        title: "Quién lo recibió",
        body: "Las últimas empresas contactadas, las más recientes primero, con su estado. Ver todo abre la página completa de Departure.",
        anchor: "Departure",
      },
      "dash-quick-start": {
        title: "Crea las piezas por separado",
        body: "Crea aquí en cualquier momento una cuenta de correo, un público, una plantilla o un horario y vincúlalo a cualquier copilot. Ahora veamos dónde acaba cada correo enviado.",
        anchor: "Inicio rápido",
      },
      "copilots-create": {
        title: "Un copilot es una campaña",
        body: "Define a quién escribes, qué envías y cuándo. Creas el primero en seis pasos, y no sale nada hasta que pulses lanzar.",
        anchor: "Crear copilot",
      },
      "copilots-workflow": {
        title: "Seis pasos de un vistazo",
        body: "Cada fila muestra todas las etapas, de la configuración al Take-off. Haz clic en un paso o en una fila para abrir esa parte directamente.",
        anchor: "Estado del flujo",
      },
      "step1-name": {
        title: "Este nombre es solo para ti",
        body: "Solo aparece en tu propio panel. Nadie a quien escribas lo verá, así que elige algo que reconozcas dentro de tres meses.",
        anchor: "Nombre del copilot",
      },
      "step1-desc": {
        title: "Una línea basta",
        body: "Opcional. Resulta útil más adelante, cuando tengas varios copilots en marcha y quieras recordar de qué iba este.",
        anchor: "Descripción",
      },
      "step1-goal": {
        title: "Ponle un número",
        body: "«20 reuniones al mes» se puede comprobar después. «Más leads» no.",
        anchor: "Objetivo",
      },
      "step1-summary": {
        title: "Este panel te acompaña",
        body: "Se actualiza mientras completas los pasos, para que siempre sepas dónde estás. Todo se puede cambiar después.",
        anchor: "Resumen del copilot",
      },
      "step1-continue": {
        title: "Guarda sobre la marcha",
        body: "Guardar y continuar te lleva al paso 2 y conserva lo que has escrito. Con los pasos de arriba puedes volver cuando quieras.",
        anchor: "Guardar y continuar",
      },
      "step2-oauth": {
        title: "Gmail u Outlook, con un clic",
        body: "Elige el proveedor de tu dirección e inicia sesión como siempre. Emailcopilot nunca ve ni guarda tu contraseña.",
        anchor: "Recomendado",
      },
      "step2-smtp": {
        title: "Cualquier otra dirección",
        body: "Si tu correo está en otro sitio, conéctalo aquí con los datos SMTP/IMAP de tu proveedor. Después todo funciona igual.",
        anchor: "Conectar otro proveedor",
      },
      "step2-why": {
        title: "Las respuestas te llegan directamente",
        body: "Tus correos salen desde tu propia dirección, así que las respuestas llegan a tu bandeja de siempre. Sin buzón nuevo, sin nada que instalar.",
        anchor: "4. Las respuestas se quedan en tu bandeja",
      },
      "step2-saved": {
        title: "Reutiliza bandejas conectadas",
        body: "Cada buzón que conectas queda disponible aquí. Haz clic en uno para elegir desde cuál enviará este copilot.",
        anchor: "Cuentas conectadas",
      },
      "step2-continue": {
        title: "Desactivado a propósito",
        body: "El botón se activa cuando eliges o conectas una cuenta. Sin dirección de envío, un copilot no tiene desde dónde enviar.",
        anchor: "Guardar y continuar",
      },
      "step3-industry": {
        title: "Un sector por público",
        body: "Elige el sector al que quieres llegar. Es el único campo obligatorio. Para un segundo sector, crea otro público.",
        anchor: "Sector",
      },
      "step3-country": {
        title: "Elige tus países",
        body: "Elige los países donde están tus empresas objetivo. Puedes añadir varios países para llegar a varios mercados con un solo público.",
        anchor: "País",
      },
      "step3-city": {
        title: "Filtra por ciudad (opcional)",
        body: "Deja este interruptor apagado para buscar en todas las ciudades de los países elegidos, o enciéndelo para elegir ciudades concretas.",
        anchor: "Ciudad",
      },
      "step3-size": {
        title: "Fíjate en este número",
        body: "La barra lateral muestra las empresas encontradas tras la búsqueda, con cinco tamaños de Limited a Massive, para que sepas a qué ritmo se agotará tu lista.",
        anchor: "Tamaño estimado",
      },
      "step3-saved": {
        title: "Tus públicos guardados",
        body: "Cada público que creas se guarda aquí. Haz clic en una tarjeta para usarlo en otro copilot sin volver a configurar los filtros.",
        anchor: "Tu público objetivo",
      },
      "step3-continue": {
        title: "Guarda para vincularlo",
        body: "Guardar y continuar guarda los filtros o la tarjeta elegida y vincula el público a este copilot.",
        anchor: "Guardar y continuar",
      },
      "step4-name": {
        title: "Ponle el nombre de la oferta",
        body: "No solo el de la campaña. Así la misma plantilla puede servir a varios copilots y sigue siendo reutilizable.",
        anchor: "Nombre de la plantilla",
      },
      "step4-steps": {
        title: "Escribe tu primer correo",
        body: "Este es tu primer paso. Escribe aquí el correo de apertura para que cada lead reciba un primer mensaje claro y personal.",
        anchor: "Pasos",
      },
      "step4-subject": {
        title: "Corto gana a ingenioso",
        body: "Unas pocas palabras, menos de 50 caracteres, funcionan mejor porque los móviles cortan los asuntos largos. Con {{companyName}} el correo parece un mensaje personal de verdad.",
        anchor: "Asunto",
      },
      "step4-body": {
        title: "Unas 100 palabras",
        body: "Dos o tres párrafos cortos: una idea, una pregunta, una forma fácil de responder. Los correos en frío cortos se leen hasta el final y reciben más respuestas.",
        anchor: "Cuerpo del correo",
      },
      "step4-variables": {
        title: "Las variables se rellenan solas",
        body: "Haz clic en una variable para insertarla en el asunto o el texto. Justo antes del envío, cada etiqueta se sustituye por los datos reales de la empresa y del remitente.",
        anchor: "Variables",
      },
      "step4-test": {
        title: "Míralo antes que ellos",
        body: "Este botón envía el correo a tu bandeja conectada para que revises el formato y las variables antes de que lo reciba nadie más.",
        anchor: "Enviar correo de prueba",
      },
      "step4-toast": {
        title: "Correo de prueba enviado",
        body: "El correo de prueba se ha enviado a tu bandeja conectada. Es el modo de prueba: solo te llega a ti, no a tus leads.",
        anchor: "Confirmación del correo de prueba",
      },
      "step4-saved": {
        title: "Tus plantillas guardadas",
        body: "Aquí están tus plantillas guardadas con una vista previa del asunto. Haz clic en una tarjeta para cargarla en el editor y reutilizarla con un clic.",
        anchor: "Tus plantillas",
      },
      "step4-continue": {
        title: "Falta un paso",
        body: "Ya sabes a quién escribes y qué envías. El paso 5 trata solo de cuándo salen los correos.",
        anchor: "Guardar y continuar",
      },
      "step5-name": {
        title: "Ponle nombre al horario",
        body: "Como los públicos y las plantillas, los horarios se guardan y se reutilizan. Un nombre claro, como Mañanas entre semana, muestra enseguida lo que hace.",
        anchor: "Nombre del horario (si es nuevo)",
      },
      "step5-limit": {
        title: "Marca tu ritmo diario",
        body: "30 al día es un buen comienzo para una bandeja nueva, y puedes subirlo después. El límite diario protege tu reputación como remitente.",
        anchor: "Límite de envío diario",
      },
      "step5-days": {
        title: "Elige los días de trabajo",
        body: "De lunes a viernes están activos por defecto. Añade sábado o domingo solo si las empresas a las que escribes leen el correo el fin de semana.",
        anchor: "Días activos",
      },
      "step5-hours": {
        title: "Su horario, no el tuyo",
        body: "El horario de envío usa la zona horaria que eliges justo debajo. Ajusta la zona horaria y el horario laboral a tus leads.",
        anchor: "Horario de envío",
      },
      "step5-presets": {
        title: "Tus horarios guardados",
        body: "Reutiliza un Flight Schedule existente con un clic, o cambia los campos de arriba para guardar una copia nueva sin modificar los horarios de otros copilots.",
        anchor: "Tus flight schedules",
      },
      "step5-volume": {
        title: "Cuánto durará tu lista",
        body: "Multiplica tu límite diario por los días activos al mes para estimar tu volumen mensual. Compáralo con el tamaño de tu público.",
        anchor: "Volumen mensual estimado",
      },
      "step5-continue": {
        title: "El horario marca el ritmo",
        body: "Guardar y continuar vincula este Flight Schedule y pasa al paso 6, Take-off, para que lo revises todo antes de enviar.",
        anchor: "Guardar y continuar",
      },
      "step6-review": {
        title: "Un último vistazo",
        body: "Todas tus decisiones en una pantalla. Haz clic en una tarjeta si quieres cambiar algo antes del Take-off.",
        anchor: "Revisa tu copilot",
      },
      "step6-actions": {
        title: "Tres botones, solo lanzar envía",
        body: "Enviar correo de prueba deja una vista previa en tu bandeja. Guardar como borrador lo guarda todo de forma segura. Lanzar copilot empieza a enviar, y puedes pausar cuando quieras.",
        anchor: "Lanzar copilot",
      },
      "step6-relaunch": {
        title: "Editar pausa el envío",
        body: "Al abrir un copilot activo o en marcha, se pausa mientras editas para que los cambios a medias nunca se envíen. Haz clic en Relanzar copilot cuando termines.",
        anchor: "Al editar, este copilot se pausa hasta que lo vuelvas a lanzar.",
      },
      "launched-summary": {
        title: "Tu copilot está en marcha",
        body: "¡Enhorabuena! Tu copilot ha despegado. Aquí ves cuándo salen los primeros correos y desde qué buzón.",
        anchor: "Copilot lanzado",
      },
      "launched-stats": {
        title: "El lanzamiento de un vistazo",
        body: "Revisa el estado, las empresas en cola, el ritmo diario y los días de envío activos de este copilot.",
        anchor: "Datos del lanzamiento",
      },
      "launched-departure-btn": {
        title: "Sigue cada correo enviado",
        body: "Haz clic en Ver Departure para ver en directo los envíos, contactos y respuestas de este copilot.",
        anchor: "Ver Departure",
      },
      "dep-table": {
        title: "Quién recibió qué y cómo va",
        body: "Aquí ves a quién se ha escrito y cómo va cada lead. El copilot pone New, Sent, Replied, Skipped y Failed. Una vez enviado el correo, tú o tu setter elegís el siguiente paso: Follow-up, Meeting booked o uno de los estados Closed. Una etiqueta gris Excluded bajo el correo significa que esa dirección ya no recibirá correos automáticos. Con el filtro de estado marcas un grupo entero o estados sueltos.",
        anchor: "Departure",
      },
      "dep-actions": {
        title: "Los tres puntos de cada fila",
        body: "Haz clic y se abre un menú corto. Con Estado indicas cómo va el lead, también en la vista de tarjetas y en el móvil. Excluir detiene todos los correos automáticos a esa dirección. Exportar descarga la fila para que la pases a tu CRM.",
        anchor: "Menú de acciones",
      },
      "dep-replies": {
        title: "Esta parte es tuya",
        body: "El copilot inicia conversaciones. Nunca las contesta. Las respuestas llegan a tu bandeja y desde ahí tomas el relevo.",
        anchor: "Respuestas",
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