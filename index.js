// Bot Telegram Éducatif - Version simplifiée pour GitHub
const TelegramBot = require(‘node-telegram-bot-api’);

// Token du bot (sera remplacé par Railway)
const token = process.env.BOT_TOKEN || ‘VOTRE_TOKEN_ICI’;
const bot = new TelegramBot(token, {polling: true});

// Données en mémoire (simple)
let courses = {};
let summaries = {};
let users = [];

console.log(‘🤖 Bot éducatif démarré !’);

// Commande de démarrage
bot.onText(//start/, (msg) => {
const chatId = msg.chat.id;
const welcomeMsg = `
🎓 *Bot Éducatif GRATUIT*

📅 *PLANNING*
/planning - Voir le planning
/demain - Cours de demain
/ajouter - Ajouter un cours

📚 *RÉSUMÉS*
/matieres - Liste des matières
/resume - Voir un résumé
/nouveau - Créer un résumé

🔍 /chercher - Rechercher
ℹ️ /aide - Aide complète

*Tapez /aide pour voir tous les formats*
`;

```
bot.sendMessage(chatId, welcomeMsg, {parse_mode: 'Markdown'});

// Enregistrer utilisateur
if (!users.find(u => u.id === msg.from.id)) {
    users.push({
        id: msg.from.id,
        name: msg.from.first_name || 'Utilisateur',
        joined: new Date().toISOString()
    });
    console.log('Nouvel utilisateur:', msg.from.first_name);
}
```

});

// Planning de la semaine
bot.onText(//planning/, (msg) => {
const chatId = msg.chat.id;

```
let planning = "📅 *PLANNING DE LA SEMAINE*\n\n";

if (Object.keys(courses).length === 0) {
    planning += "Aucun cours programmé.\n\n";
    planning += "💡 Utilisez /ajouter pour ajouter des cours\n";
    planning += "Format: Matière | JJ/MM | HH:MM | Professeur";
} else {
    for (let date in courses) {
        planning += `📅 *${date}*\n`;
        courses[date].forEach(course => {
            planning += `  • ${course.time} - ${course.subject}\n`;
            planning += `    👨‍🏫 ${course.teacher}\n`;
        });
        planning += "\n";
    }
}

bot.sendMessage(chatId, planning, {parse_mode: 'Markdown'});
```

});

// Cours de demain
bot.onText(//demain/, (msg) => {
const chatId = msg.chat.id;

```
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = tomorrow.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit'});

let response = `📚 *COURS DE DEMAIN (${tomorrowStr})*\n\n`;

if (courses[tomorrowStr]) {
    courses[tomorrowStr].forEach((course, index) => {
        response += `${index + 1}. *${course.subject}*\n`;
        response += `   🕒 ${course.time}\n`;
        response += `   👨‍🏫 ${course.teacher}\n\n`;
    });
} else {
    response += "🎉 Aucun cours prévu demain !";
}

bot.sendMessage(chatId, response, {parse_mode: 'Markdown'});
```

});

// Ajouter un cours
bot.onText(//ajouter/, (msg) => {
const chatId = msg.chat.id;
const instructions = `
➕ *AJOUTER UN COURS*

Envoyez votre cours dans ce format :
`Mathématiques | 15/12 | 14:00 | M. Dupont`

Exemple complet :
`Histoire | 20/12 | 09:30 | Mme Martin`

Les 4 éléments sont obligatoires :
1️⃣ Matière
2️⃣ Date (JJ/MM)
3️⃣ Heure (HH:MM)
4️⃣ Professeur
`;

```
bot.sendMessage(chatId, instructions, {parse_mode: 'Markdown'});
```

});

// Voir les matières disponibles
bot.onText(//matieres/, (msg) => {
const chatId = msg.chat.id;

```
const subjects = Object.keys(summaries);
let response = "📚 *MATIÈRES DISPONIBLES*\n\n";

if (subjects.length === 0) {
    response += "Aucune matière disponible.\n\n";
    response += "💡 Utilisez /nouveau pour créer un résumé";
} else {
    subjects.forEach(subject => {
        response += `• ${subject.charAt(0).toUpperCase() + subject.slice(1)}\n`;
    });
    response += "\n💡 Tapez: /resume nommatière";
}

bot.sendMessage(chatId, response, {parse_mode: 'Markdown'});
```

});

// Voir un résumé
bot.onText(//resume (.+)/, (msg, match) => {
const chatId = msg.chat.id;
const subject = match[1].toLowerCase().trim();

```
if (summaries[subject]) {
    let response = `📖 *RÉSUMÉ - ${subject.toUpperCase()}*\n\n`;
    response += summaries[subject].content + "\n\n";
    response += `👤 _Par ${summaries[subject].author}_`;
    bot.sendMessage(chatId, response, {parse_mode: 'Markdown'});
} else {
    bot.sendMessage(chatId, `❌ Aucun résumé pour "${subject}"\n💡 Utilisez /nouveau pour en créer un`);
}
```

});

// Créer un nouveau résumé
bot.onText(//nouveau/, (msg) => {
const chatId = msg.chat.id;
const instructions = `
📝 *CRÉER UN RÉSUMÉ*

Envoyez votre résumé dans ce format :
`RESUME: Mathématiques | Les dérivées permettent de…`

Exemple complet :
`RESUME: Histoire | La Révolution française de 1789…`

Format obligatoire :
• Commencer par RESUME:
• Nom de la matière
• | (barre verticale)
• Contenu du résumé
`;

```
bot.sendMessage(chatId, instructions, {parse_mode: 'Markdown'});
```

});

// Rechercher
bot.onText(//chercher (.+)/, (msg, match) => {
const chatId = msg.chat.id;
const query = match[1].toLowerCase();

```
let results = [];

// Chercher dans les résumés
for (let subject in summaries) {
    if (summaries[subject].content.toLowerCase().includes(query)) {
        results.push(`📚 ${subject}: ${summaries[subject].content.substring(0, 100)}...`);
    }
}

// Chercher dans les cours
for (let date in courses) {
    courses[date].forEach(course => {
        if (course.subject.toLowerCase().includes(query) || 
            course.teacher.toLowerCase().includes(query)) {
            results.push(`📅 ${course.subject} le ${date} avec ${course.teacher}`);
        }
    });
}

let response = `🔍 *RÉSULTATS* pour "${query}"\n\n`;

if (results.length > 0) {
    results.forEach((result, index) => {
        response += `${index + 1}. ${result}\n\n`;
    });
} else {
    response += "❌ Aucun résultat trouvé";
}

bot.sendMessage(chatId, response, {parse_mode: 'Markdown'});
```

});

// Aide
bot.onText(//aide/, (msg) => {
const chatId = msg.chat.id;
const help = `
🤖 *AIDE COMPLÈTE*

📅 *PLANNING*
/planning - Planning complet
/demain - Cours de demain
/ajouter - Ajouter un cours

📚 *RÉSUMÉS*
/matieres - Voir toutes les matières
/resume [matière] - Voir un résumé
/nouveau - Créer un résumé

🔍 *RECHERCHE*
/chercher [mot] - Rechercher partout

📋 *FORMATS OBLIGATOIRES*

**Cours:**
`Mathématiques | 15/12 | 14:00 | M. Dupont`

**Résumé:**
`RESUME: Histoire | La révolution de 1789…`

🆓 *Bot 100% GRATUIT*
`;

```
bot.sendMessage(chatId, help, {parse_mode: 'Markdown'});
```

});

// Gestion des messages normaux
bot.on(‘message’, (msg) => {
if (msg.text && !msg.text.startsWith(’/’)) {
const text = msg.text.trim();
const chatId = msg.chat.id;

```
    // Ajouter un cours
    if (text.includes('|') && !text.startsWith('RESUME:')) {
        const parts = text.split('|').map(p => p.trim());
        
        if (parts.length >= 4) {
            const course = {
                subject: parts[0],
                date: parts[1],
                time: parts[2],
                teacher: parts[3],
                addedBy: msg.from.first_name || 'Inconnu'
            };
            
            if (!courses[course.date]) {
                courses[course.date] = [];
            }
            courses[course.date].push(course);
            
            bot.sendMessage(chatId, 
                `✅ *Cours ajouté !*\n\n` +
                `📚 ${course.subject}\n` +
                `📅 ${course.date} à ${course.time}\n` +
                `👨‍🏫 ${course.teacher}`,
                {parse_mode: 'Markdown'}
            );
        } else {
            bot.sendMessage(chatId, "❌ Format incorrect. Utilisez: Matière | JJ/MM | HH:MM | Professeur");
        }
    }
    // Ajouter un résumé
    else if (text.startsWith('RESUME:')) {
        const content = text.replace('RESUME:', '').trim();
        const parts = content.split('|').map(p => p.trim());
        
        if (parts.length >= 2) {
            const subject = parts[0].toLowerCase();
            const summary = parts[1];
            
            summaries[subject] = {
                content: summary,
                author: msg.from.first_name || 'Inconnu',
                created: new Date().toISOString()
            };
            
            bot.sendMessage(chatId,
                `✅ *Résumé créé !*\n\n` +
                `📚 ${parts[0]}\n` +
                `📝 ${summary.substring(0, 100)}${summary.length > 100 ? '...' : ''}`,
                {parse_mode: 'Markdown'}
            );
        } else {
            bot.sendMessage(chatId, "❌ Format incorrect. Utilisez: RESUME: Matière | Contenu");
        }
    }
}
```

});

// Statistiques
bot.onText(//stats/, (msg) => {
const chatId = msg.chat.id;

```
const totalCourses = Object.values(courses).flat().length;
const totalSummaries = Object.keys(summaries).length;
const totalUsers = users.length;

const stats = `📊 *STATISTIQUES*\n\n` +
             `👥 Utilisateurs: ${totalUsers}\n` +
             `📅 Cours: ${totalCourses}\n` +
             `📚 Résumés: ${totalSummaries}\n\n` +
             `🆓 Bot 100% gratuit !`;

bot.sendMessage(chatId, stats, {parse_mode: 'Markdown'});
```

});

// Gestion des erreurs
bot.on(‘polling_error’, (error) => {
console.log(‘Erreur polling:’, error);
});

bot.on(‘error’, (error) => {
console.log(‘Erreur bot:’, error);
});

console.log(‘✅ Bot prêt à recevoir des messages !’);
