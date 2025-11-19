// Configuration de l'API Backend
const API_URL = "http://localhost:3000/api";

// État de l'application
let authToken = null;
let currentUser = null;
let currentTab = "home";
let userAccounts = [];
let billPayees = [];
let notifications = [];
let currentLang = localStorage.getItem('bca_lang') || 'fr';

// ============================================================================
// SYSTÈME DE TRADUCTION
// ============================================================================

const translations = {
  fr: {
    // Navigation
    continue: "Continuer",
    login: "Connexion",
    logout: "Se déconnecter",
    home: "Accueil",
    accounts: "Comptes",
    profile: "Profil",
    notifications: "Notifications",
    
    // Authentification
    identifier: "Numéro de client ou courriel",
    password: "Mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    signIn: "Se connecter",
    connecting: "Connexion en cours...",
    
    // Tableau de bord
    hello: "Bonjour",
    quickOverview: "Voici un aperçu rapide de vos comptes.",
    connected: "Connecté",
    balanceOf: "Solde du",
    transfer: "Virement",
    payBill: "Payer une facture",
    yourAccounts: "Vos comptes",
    
    // Comptes
    checking: "Chèques",
    savings: "Épargne",
    lastActivity: "Dernière activité :",
    seeTransactions: "Voir transactions",
    details: "Détails",
    currentBalance: "Solde actuel",
    recentTransactions: "Transactions récentes",
    noTransactions: "Aucune transaction récente.",
    backToAccounts: "Retour aux comptes",
    
    // Virements
    newTransfer: "Nouveau virement",
    sourceAccount: "Compte source",
    destinationAccount: "Compte de destination",
    amount: "Montant (CAD)",
    confirmTransfer: "Confirmer le virement",
    cancel: "Annuler",
    processingTransfer: "Traitement du virement...",
    
    // Paiements
    newPayment: "Nouveau paiement",
    beneficiary: "Bénéficiaire",
    confirmPayment: "Confirmer le paiement",
    processingPayment: "Traitement du paiement...",
    
    // Profil
    clientProfile: "Profil du client",
    name: "Nom :",
    clientNumber: "Numéro de client :",
    email: "Courriel :",
    preferences: "Préférences",
    language: "Langue",
    french: "Français",
    english: "Anglais",
    notificationSettings: "Notifications",
    importantOnly: "Notifications importantes seulement",
    allNotifications: "Toutes les notifications",
    noNotifications: "Aucune notification",
    prototypeNote: "Note: toutes les fonctionnalités sont simulées pour la démonstration du prototype.",
    
    // Notifications
    noNewNotifications: "Aucune notification",
    markAllAsRead: "Tout marquer comme lu",
    newNotification: "Nouvelle notification",
    
    // Erreurs
    fillAllFields: "Veuillez remplir tous les champs avec des valeurs valides.",
    differentAccounts: "Les comptes source et destination doivent être différents.",
    enterCredentials: "Veuillez saisir vos identifiants.",
  },
  en: {
    // Navigation
    continue: "Continue",
    login: "Login",
    logout: "Logout",
    home: "Home",
    accounts: "Accounts",
    profile: "Profile",
    notifications: "Notifications",
    
    // Authentication
    identifier: "Client number or email",
    password: "Password",
    forgotPassword: "Forgot password?",
    signIn: "Sign in",
    connecting: "Connecting...",
    
    // Dashboard
    hello: "Hello",
    quickOverview: "Here's a quick overview of your accounts.",
    connected: "Connected",
    balanceOf: "Balance of",
    transfer: "Transfer",
    payBill: "Pay a bill",
    yourAccounts: "Your accounts",
    
    // Accounts
    checking: "Checking",
    savings: "Savings",
    lastActivity: "Last activity:",
    seeTransactions: "See transactions",
    details: "Details",
    currentBalance: "Current balance",
    recentTransactions: "Recent transactions",
    noTransactions: "No recent transactions.",
    backToAccounts: "Back to accounts",
    
    // Transfers
    newTransfer: "New transfer",
    sourceAccount: "Source account",
    destinationAccount: "Destination account",
    amount: "Amount (CAD)",
    confirmTransfer: "Confirm transfer",
    cancel: "Cancel",
    processingTransfer: "Processing transfer...",
    
    // Payments
    newPayment: "New payment",
    beneficiary: "Beneficiary",
    confirmPayment: "Confirm payment",
    processingPayment: "Processing payment...",
    
    // Profile
    clientProfile: "Client profile",
    name: "Name:",
    clientNumber: "Client number:",
    email: "Email:",
    preferences: "Preferences",
    language: "Language",
    french: "French",
    english: "English",
    notificationSettings: "Notifications",
    importantOnly: "Important notifications only",
    allNotifications: "All notifications",
    noNotifications: "No notifications",
    prototypeNote: "Note: all features are simulated for prototype demonstration.",
    
    // Notifications
    noNewNotifications: "No notifications",
    markAllAsRead: "Mark all as read",
    newNotification: "New notification",
    
    // Errors
    fillAllFields: "Please fill all fields with valid values.",
    differentAccounts: "Source and destination accounts must be different.",
    enterCredentials: "Please enter your credentials.",
  }
};

function t(key) {
  return translations[currentLang][key] || key;
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('bca_lang', lang);
  // Rafraîchir l'écran actuel
  if (currentUser) {
    showTab(currentTab);
  }
}

// ============================================================================
// HELPERS API
// ============================================================================

/**
 * Effectue un appel API avec gestion des erreurs
 */
async function apiCall(endpoint, options = {}) {
  try {
    const config = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur API");
    }

    return data;
  } catch (error) {
    console.error("Erreur API:", error);
    throw error;
  }
}

/**
 * Formate une date ISO en format lisible
 */
function formatDate(isoDate) {
  const date = new Date(isoDate);
  const options = { day: "numeric", month: "short" };
  return date.toLocaleDateString("fr-CA", options);
}

// Gestion de navigation entre écrans principaux
function goToScreen(name) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));

  if (name === "login") {
    document.getElementById("screen-login").classList.add("active");
  } else if (name === "main") {
    document.getElementById("screen-main").classList.add("active");
    showTab("home");
  } else {
    document.getElementById("screen-splash").classList.add("active");
  }
}

// Authentification via le backend
async function login() {
  const identifier = document.getElementById("login-identifier").value.trim();
  const password = document.getElementById("login-password").value.trim();
  const errorEl = document.getElementById("login-error");

  if (!identifier || !password) {
    errorEl.textContent = "Veuillez saisir vos identifiants.";
    return;
  }

  try {
    errorEl.textContent = "Connexion en cours...";
    
    // Appel à l'API backend (qui communiquerait avec Tomcat en production)
    const response = await apiCall("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });

    if (response.success) {
      authToken = response.token;
      currentUser = response.user;
      errorEl.textContent = "";
      document.getElementById("login-password").value = "";
      
      // Charger les données initiales
      await loadInitialData();
      goToScreen("main");
    }
  } catch (error) {
    errorEl.textContent = error.message || "Identifiants incorrects";
  }
}

// Charger les données initiales après connexion
async function loadInitialData() {
  try {
    // Charger les comptes
    const accountsData = await apiCall("/accounts");
    userAccounts = accountsData.accounts || [];

    // Charger les bénéficiaires de factures
    const payeesData = await apiCall("/bill-payees");
    billPayees = payeesData.payees || [];

    // Charger les notifications
    await loadNotifications();
  } catch (error) {
    console.error("Erreur lors du chargement des données:", error);
  }
}

// ============================================================================
// GESTION DES NOTIFICATIONS
// ============================================================================

async function loadNotifications() {
  try {
    const response = await apiCall("/notifications");
    notifications = response.notifications || [];
    updateNotificationBadge(response.unreadCount || 0);
  } catch (error) {
    console.error("Erreur lors du chargement des notifications:", error);
  }
}

function updateNotificationBadge(count) {
  const badge = document.getElementById("notification-badge");
  if (badge) {
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }
}

function toggleNotifications() {
  const panel = document.getElementById("notification-panel");
  const overlay = document.getElementById("notification-overlay");
  
  if (panel && overlay) {
    const isOpen = panel.classList.contains("open");
    
    if (isOpen) {
      panel.classList.remove("open");
      overlay.classList.remove("open");
    } else {
      panel.classList.add("open");
      overlay.classList.add("open");
      renderNotifications();
    }
  }
}

function renderNotifications() {
  const content = document.getElementById("notification-panel-content");
  const title = document.getElementById("notification-panel-title");
  const markAllBtn = document.getElementById("mark-all-read-btn");
  
  if (title) {
    title.textContent = t('notifications');
  }
  
  if (markAllBtn) {
    markAllBtn.textContent = t('markAllAsRead');
  }
  
  if (!content) return;

  if (notifications.length === 0) {
    content.innerHTML = `
      <div class="notification-empty">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 1rem; display: block; opacity: 0.3;">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        <p>${t('noNewNotifications')}</p>
      </div>
    `;
    return;
  }

  const notificationItems = notifications
    .map(
      (notif) => `
    <div class="notification-item ${!notif.read ? 'unread' : ''}" onclick="markNotificationAsRead('${notif.id}')">
      <div class="notification-item-title">
        ${getNotificationIcon(notif.type)} ${getNotificationTitle(notif.type)}
      </div>
      <div class="notification-item-message">${notif.message}</div>
      <div class="notification-item-time">${formatNotificationTime(notif.timestamp)}</div>
    </div>
  `
    )
    .join("");

  content.innerHTML = notificationItems;
}

function getNotificationIcon(type) {
  switch (type) {
    case 'transfer':
      return '💸';
    case 'bill_payment':
      return '📄';
    case 'account':
      return '💳';
    default:
      return '🔔';
  }
}

function getNotificationTitle(type) {
  switch (type) {
    case 'transfer':
      return currentLang === 'fr' ? 'Virement' : 'Transfer';
    case 'bill_payment':
      return currentLang === 'fr' ? 'Paiement' : 'Payment';
    case 'account':
      return currentLang === 'fr' ? 'Compte' : 'Account';
    default:
      return currentLang === 'fr' ? 'Notification' : 'Notification';
  }
}

function formatNotificationTime(isoDate) {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (currentLang === 'fr') {
    if (diffMins < 1) return "À l'instant";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
  } else {
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
  }

  return formatDate(isoDate);
}

async function markNotificationAsRead(notificationId) {
  try {
    await apiCall(`/notifications/${notificationId}/read`, {
      method: "POST",
    });
    
    // Mettre à jour localement
    const notif = notifications.find(n => n.id === notificationId);
    if (notif) {
      notif.read = true;
    }
    
    // Recharger les notifications pour mettre à jour le badge
    await loadNotifications();
    renderNotifications();
  } catch (error) {
    console.error("Erreur lors du marquage de la notification:", error);
  }
}

async function markAllNotificationsAsRead() {
  try {
    await apiCall("/notifications/read-all", {
      method: "POST",
    });
    
    // Mettre à jour localement
    notifications.forEach(n => n.read = true);
    
    // Recharger les notifications
    await loadNotifications();
    renderNotifications();
  } catch (error) {
    console.error("Erreur lors du marquage des notifications:", error);
  }
}

// Gestion des tabs dans l'écran principal
function showTab(tabName) {
  currentTab = tabName;
  document
    .querySelectorAll(".tab-item")
    .forEach((t) => t.classList.remove("active"));

  const mainTitle = document.getElementById("main-title");
  const mainContent = document.getElementById("main-content");

  // Mettre à jour les labels des tabs
  updateTabLabels();

  if (tabName === "home") {
    document.getElementById("tab-home").classList.add("active");
    mainTitle.textContent = t('home');
    mainContent.innerHTML = renderHome();
  } else if (tabName === "accounts") {
    document.getElementById("tab-accounts").classList.add("active");
    mainTitle.textContent = t('accounts');
    mainContent.innerHTML = renderAccounts();
  } else if (tabName === "profile") {
    document.getElementById("tab-profile").classList.add("active");
    mainTitle.textContent = t('profile');
    mainContent.innerHTML = renderProfile();
  }
}

function updateTabLabels() {
  const tabHome = document.getElementById("tab-home");
  const tabAccounts = document.getElementById("tab-accounts");
  const tabProfile = document.getElementById("tab-profile");

  if (tabHome) tabHome.textContent = t('home');
  if (tabAccounts) tabAccounts.textContent = t('accounts');
  if (tabProfile) tabProfile.textContent = t('profile');
}

// Rendu du tableau de bord
function renderHome() {
  if (userAccounts.length === 0) {
    return `<div class="text-muted">${currentLang === 'fr' ? 'Aucun compte trouvé.' : 'No accounts found.'}</div>`;
  }

  const primary = userAccounts[0];
  const accountsList = userAccounts
    .map(
      (acc) => `
      <div class="row mt-sm">
        <div>
          <div class="text-sm">${acc.name}</div>
          <div class="text-muted">${currentLang === 'fr' ? t('lastActivity') : t('lastActivity')} ${acc.lastActivity}</div>
        </div>
        <div class="text-right">
          <div class="text-sm">${acc.balance.toFixed(2)} ${acc.currency}</div>
          <button class="btn small" onclick="openAccountDetails('${acc.id}')">${t('details')}</button>
        </div>
      </div>
    `
    )
    .join("");

  return `
    <section>
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${t('hello')}, ${currentUser?.name ?? "client"}</div>
            <div class="text-muted text-sm">${t('quickOverview')}</div>
          </div>
          <span class="badge">${t('connected')}</span>
        </div>
        <div class="mt-md">
          <div class="balance">${primary.balance.toFixed(2)} ${primary.currency}</div>
          <div class="balance-label">${t('balanceOf')} ${primary.name}</div>
        </div>
        <div class="actions-row mt-md">
          <button class="btn small primary" onclick="openTransfer()">${t('transfer')}</button>
          <button class="btn small" onclick="openBillPayment()">${t('payBill')}</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">${t('yourAccounts')}</div>
        </div>
        <div class="mt-sm">
          ${accountsList}
        </div>
      </div>
    </section>
  `;
}

// Rendu de la liste de tous les comptes
function renderAccounts() {
  if (userAccounts.length === 0) {
    return '<div class="text-muted">Aucun compte trouvé.</div>';
  }

  return `
    <section>
      ${userAccounts
        .map(
          (acc) => `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${acc.name}</div>
              <div class="text-muted text-sm">${acc.type}</div>
            </div>
            <span class="chip">${acc.id}</span>
          </div>
          <div class="mt-sm">
            <div class="balance">${acc.balance.toFixed(2)} ${acc.currency}</div>
            <div class="balance-label">Dernière activité : ${acc.lastActivity}</div>
          </div>
          <div class="actions-row mt-md">
            <button class="btn small primary" onclick="openAccountDetails('${acc.id}')">Voir transactions</button>
            <button class="btn small" onclick="openTransfer('${acc.id}')">Virement</button>
          </div>
        </div>
      `
        )
        .join("")}
    </section>
  `;
}

// Rendu de la section Profil
function renderProfile() {
  return `
    <section>
      <div class="card">
        <div class="card-header">
          <div class="card-title">${t('clientProfile')}</div>
        </div>
        <div class="mt-sm">
          <div class="text-sm"><strong>${t('name')}</strong> ${currentUser?.name}</div>
          <div class="text-sm mt-sm"><strong>${t('clientNumber')}</strong> ${currentUser?.id}</div>
          <div class="text-sm mt-sm"><strong>${t('email')}</strong> ${currentUser?.email}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">${t('preferences')}</div>
        </div>
        <div class="mt-sm">
          <div class="field">
            <span>${t('language')}</span>
            <select id="language-select" onchange="setLanguage(this.value)">
              <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>${t('french')}</option>
              <option value="en" ${currentLang === 'en' ? 'selected' : ''}>${t('english')}</option>
            </select>
          </div>
          <div class="field">
            <span>${t('notificationSettings')}</span>
            <select>
              <option>${t('importantOnly')}</option>
              <option>${t('allNotifications')}</option>
              <option>${t('noNotifications')}</option>
            </select>
          </div>
        </div>
      </div>

      <button class="btn" onclick="logout()">${t('logout')}</button>
      <p class="text-muted mt-sm text-sm">${t('prototypeNote')}</p>
    </section>
  `;
}

// Détails d'un compte spécifique avec chargement des transactions depuis le backend
async function openAccountDetails(accountId) {
  const acc = userAccounts.find((a) => a.id === accountId);
  if (!acc) {
    alert("Compte non trouvé");
    return;
  }

  const mainContent = document.getElementById("main-content");
  const mainTitle = document.getElementById("main-title");
  mainTitle.textContent = acc.name;

  // Afficher un chargement
  mainContent.innerHTML = '<div class="text-muted">Chargement des transactions...</div>';

  try {
    // Charger les transactions depuis le backend
    const response = await apiCall(`/transactions/${accountId}`);
    const txs = response.transactions || [];

    const txRows = txs
      .map(
        (t) => `
      <div class="transaction-row">
        <div class="transaction-main">
          <span class="transaction-desc">${t.label}</span>
          <span class="transaction-date">${formatDate(t.date)}</span>
        </div>
        <span class="transaction-amount ${
          t.amount >= 0 ? "positive" : "negative"
        }">${t.amount >= 0 ? "+" : ""}${t.amount.toFixed(2)} CAD</span>
      </div>
    `
      )
      .join("");

    mainContent.innerHTML = `
      <section>
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${acc.name}</div>
              <div class="text-muted text-sm">${acc.type} • ${acc.id}</div>
            </div>
          </div>
          <div class="mt-sm">
            <div class="balance">${acc.balance.toFixed(2)} ${acc.currency}</div>
            <div class="balance-label">Solde actuel</div>
          </div>
          <div class="actions-row mt-md">
            <button class="btn small primary" onclick="openTransfer('${acc.id}')">Virement</button>
            <button class="btn small" onclick="openBillPayment('${acc.id}')">Payer une facture</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Transactions récentes</div>
          </div>
          <div class="transactions-list">
            ${txRows || '<p class="text-muted">Aucune transaction récente.</p>'}
          </div>
        </div>

        <button class="btn" onclick="showTab('accounts')">Retour aux comptes</button>
      </section>
    `;
  } catch (error) {
    mainContent.innerHTML = `<div class="error">Erreur lors du chargement des transactions: ${error.message}</div>`;
  }
}

// Formulaire de virement
function openTransfer(defaultFromId) {
  const mainContent = document.getElementById("main-content");
  const mainTitle = document.getElementById("main-title");
  mainTitle.textContent = "Virement";

  const options = userAccounts
    .map(
      (a) => `<option value="${a.id}" ${
        defaultFromId === a.id ? "selected" : ""
      }>${a.name} (${a.id})</option>`
    )
    .join("");

  const toOptions = userAccounts
    .map((a) => `<option value="${a.id}">${a.name} (${a.id})</option>`)
    .join("");

  mainContent.innerHTML = `
    <section>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Nouveau virement</div>
        </div>
        <div class="mt-sm">
          <div class="field">
            <span>Compte source</span>
            <select id="transfer-from">${options}</select>
          </div>
          <div class="field">
            <span>Compte de destination</span>
            <select id="transfer-to">${toOptions}</select>
          </div>
          <div class="field">
            <span>Montant (CAD)</span>
            <input id="transfer-amount" type="number" min="0" step="0.01" placeholder="0.00" />
          </div>
          <p id="transfer-error" class="error"></p>
          <button class="btn primary" onclick="confirmTransfer()">Confirmer le virement</button>
          <button class="btn" onclick="showTab('home')">Annuler</button>
        </div>
      </div>
    </section>
  `;
}

async function confirmTransfer() {
  const fromId = document.getElementById("transfer-from").value;
  const toId = document.getElementById("transfer-to").value;
  const amount = parseFloat(document.getElementById("transfer-amount").value);
  const errorEl = document.getElementById("transfer-error");

  if (!fromId || !toId || isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Veuillez remplir tous les champs avec des valeurs valides.";
    return;
  }

  if (fromId === toId) {
    errorEl.textContent = "Les comptes source et destination doivent être différents.";
    return;
  }

  try {
    errorEl.textContent = "Traitement du virement...";

    // Appel au backend (qui communiquerait avec Tomcat en production)
    const response = await apiCall("/transfer", {
      method: "POST",
      body: JSON.stringify({
        fromAccountId: fromId,
        toAccountId: toId,
        amount: amount,
      }),
    });

    if (response.success) {
      alert(response.message);
      // Recharger les comptes pour mettre à jour les soldes
      await loadInitialData();
      showTab("home");
    }
  } catch (error) {
    errorEl.textContent = error.message || "Erreur lors du virement";
  }
}

// Formulaire de paiement de facture
function openBillPayment(defaultFromId) {
  const mainContent = document.getElementById("main-content");
  const mainTitle = document.getElementById("main-title");
  mainTitle.textContent = "Paiement de facture";

  const fromOptions = userAccounts
    .map(
      (a) => `<option value="${a.id}" ${
        defaultFromId === a.id ? "selected" : ""
      }>${a.name} (${a.id})</option>`
    )
    .join("");

  const payeeOptions = billPayees
    .map((p) => `<option value="${p.id}">${p.name}</option>`)
    .join("");

  mainContent.innerHTML = `
    <section>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Nouveau paiement</div>
        </div>
        <div class="mt-sm">
          <div class="field">
            <span>Bénéficiaire</span>
            <select id="bill-payee">${payeeOptions}</select>
          </div>
          <div class="field">
            <span>Compte source</span>
            <select id="bill-from">${fromOptions}</select>
          </div>
          <div class="field">
            <span>Montant (CAD)</span>
            <input id="bill-amount" type="number" min="0" step="0.01" placeholder="0.00" />
          </div>
          <p id="bill-error" class="error"></p>
          <button class="btn primary" onclick="confirmBillPayment()">Confirmer le paiement</button>
          <button class="btn" onclick="showTab('home')">Annuler</button>
        </div>
      </div>
    </section>
  `;
}

async function confirmBillPayment() {
  const payeeId = document.getElementById("bill-payee").value;
  const fromId = document.getElementById("bill-from").value;
  const amount = parseFloat(document.getElementById("bill-amount").value);
  const errorEl = document.getElementById("bill-error");

  if (!payeeId || !fromId || isNaN(amount) || amount <= 0) {
    errorEl.textContent = "Veuillez remplir tous les champs avec des valeurs valides.";
    return;
  }

  try {
    errorEl.textContent = "Traitement du paiement...";

    // Appel au backend (qui communiquerait avec Tomcat en production)
    const response = await apiCall("/bill-payment", {
      method: "POST",
      body: JSON.stringify({
        payeeId: payeeId,
        fromAccountId: fromId,
        amount: amount,
      }),
    });

    if (response.success) {
      alert(response.message);
      // Recharger les comptes pour mettre à jour les soldes
      await loadInitialData();
      showTab("home");
    }
  } catch (error) {
    errorEl.textContent = error.message || "Erreur lors du paiement";
  }
}

async function logout() {
  try {
    // Informer le backend de la déconnexion
    await apiCall("/auth/logout", { method: "POST" });
  } catch (error) {
    console.error("Erreur lors de la déconnexion:", error);
  }

  // Réinitialiser l'état local
  authToken = null;
  currentUser = null;
  userAccounts = [];
  billPayees = [];
  document.getElementById("login-identifier").value = "";
  document.getElementById("login-password").value = "";
  goToScreen("login");
}

// Initialisation
window.addEventListener("load", () => {
  // Commencer par l'écran splash
  goToScreen("splash");
});
