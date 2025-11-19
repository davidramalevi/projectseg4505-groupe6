/**
 * Backend prototype pour BCA - Application bancaire mobile
 * 
 * Ce serveur simule l'intégration avec le système bancaire Tomcat existant de la BCA.
 * Dans le système réel, ce serveur agirait comme un middleware/adaptateur qui:
 * - Reçoit les requêtes de l'application mobile
 * - Communique avec le backend Tomcat via ses APIs existantes
 * - Retourne les données formatées à l'application mobile
 * 
 * Pour le prototype, les données sont mockées pour la démonstration.
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Permet les requêtes depuis le frontend
app.use(express.json());

// ============================================================================
// DONNÉES MOCKÉES (simulant la base de données Tomcat)
// ============================================================================

const MOCK_USERS = [
  {
    id: "123456",
    name: "Jean Dupont",
    email: "jean.dupont@bca.ca",
    password: "demo123", // En prod: hashé!
  },
  {
    id: "789012",
    name: "Marie Lambert",
    email: "marie.lambert@bca.ca",
    password: "demo456",
  },
];

const MOCK_ACCOUNTS = {
  "123456": [
    {
      id: "CHK-001",
      userId: "123456",
      name: "Compte chèques",
      type: "Chèques",
      balance: 1840.25,
      currency: "CAD",
      lastActivity: "Paiement carte - 45,90$",
    },
    {
      id: "SVG-001",
      userId: "123456",
      name: "Compte épargne",
      type: "Épargne",
      balance: 5200.0,
      currency: "CAD",
      lastActivity: "Intérêts mensuels +5,20$",
    },
  ],
  "789012": [
    {
      id: "CHK-002",
      userId: "789012",
      name: "Compte chèques",
      type: "Chèques",
      balance: 3250.75,
      currency: "CAD",
      lastActivity: "Dépôt ATM +200$",
    },
  ],
};

const MOCK_TRANSACTIONS = {
  "CHK-001": [
    {
      id: 1,
      accountId: "CHK-001",
      label: "Épicerie Metro",
      date: "2025-11-18",
      amount: -82.4,
      category: "Achats",
    },
    {
      id: 2,
      accountId: "CHK-001",
      label: "Virement reçu - Paul",
      date: "2025-11-17",
      amount: 150.0,
      category: "Virement",
    },
    {
      id: 3,
      accountId: "CHK-001",
      label: "Paiement facture Hydro",
      date: "2025-11-15",
      amount: -95.3,
      category: "Facture",
    },
    {
      id: 6,
      accountId: "CHK-001",
      label: "Restaurant Le Baccara",
      date: "2025-11-14",
      amount: -68.5,
      category: "Restaurants",
    },
  ],
  "SVG-001": [
    {
      id: 4,
      accountId: "SVG-001",
      label: "Transfert depuis chèques",
      date: "2025-11-10",
      amount: 200.0,
      category: "Virement",
    },
    {
      id: 5,
      accountId: "SVG-001",
      label: "Intérêts mensuels",
      date: "2025-11-01",
      amount: 5.2,
      category: "Intérêts",
    },
  ],
  "CHK-002": [
    {
      id: 7,
      accountId: "CHK-002",
      label: "Dépôt ATM",
      date: "2025-11-16",
      amount: 200.0,
      category: "Dépôt",
    },
  ],
};

const MOCK_BILL_PAYEES = [
  { id: "HYDRO", name: "Hydro Ottawa", category: "Électricité" },
  { id: "BELL", name: "Bell Canada", category: "Télécommunications" },
  { id: "VIDEOTRON", name: "Vidéotron", category: "Télécommunications" },
  { id: "ENBRIDGE", name: "Enbridge Gas", category: "Gaz naturel" },
];

// Stockage temporaire des sessions (en prod: Redis ou base de données)
const sessions = {};

// Stockage des notifications par utilisateur
const MOCK_NOTIFICATIONS = {
  "123456": [],
  "789012": [],
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function generateToken(userId) {
  // En production: utiliser JWT ou UUID sécurisé
  return `token_${userId}_${Date.now()}`;
}

function getUserFromToken(token) {
  return sessions[token] || null;
}

function createNotification(userId, type, message, data = {}) {
  if (!MOCK_NOTIFICATIONS[userId]) {
    MOCK_NOTIFICATIONS[userId] = [];
  }
  
  const notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type, // 'transfer', 'bill_payment', 'account'
    message,
    data,
    timestamp: new Date().toISOString(),
    read: false,
  };
  
  MOCK_NOTIFICATIONS[userId].unshift(notification);
  return notification;
}

// ============================================================================
// ENDPOINTS API
// ============================================================================

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'BCA Backend Prototype - Simulation intégration Tomcat',
    timestamp: new Date().toISOString(),
  });
});

// ----------------------
// AUTHENTIFICATION
// ----------------------

/**
 * POST /api/auth/login
 * Authentifie un utilisateur
 * Body: { identifier: string, password: string }
 * 
 * Dans le système réel, ceci appellerait l'API d'auth du système Tomcat
 */
app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Identifiant et mot de passe requis',
    });
  }

  // Recherche de l'utilisateur (simulant un appel à Tomcat)
  const user = MOCK_USERS.find(
    (u) =>
      (u.id === identifier || u.email === identifier) && u.password === password
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Identifiants incorrects',
    });
  }

  // Création d'une session
  const token = generateToken(user.id);
  sessions[token] = user.id;

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

/**
 * POST /api/auth/logout
 * Déconnecte l'utilisateur
 */
app.post('/api/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token && sessions[token]) {
    delete sessions[token];
  }
  res.json({ success: true, message: 'Déconnexion réussie' });
});

// ----------------------
// COMPTES
// ----------------------

/**
 * GET /api/accounts
 * Récupère la liste des comptes de l'utilisateur connecté
 * Header: Authorization: Bearer <token>
 * 
 * Dans le système réel, ceci appellerait l'API des comptes du système Tomcat
 */
app.get('/api/accounts', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  const accounts = MOCK_ACCOUNTS[userId] || [];
  res.json({
    success: true,
    accounts,
  });
});

/**
 * GET /api/accounts/:accountId
 * Récupère les détails d'un compte spécifique
 */
app.get('/api/accounts/:accountId', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);
  const { accountId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  const userAccounts = MOCK_ACCOUNTS[userId] || [];
  const account = userAccounts.find((a) => a.id === accountId);

  if (!account) {
    return res.status(404).json({
      success: false,
      message: 'Compte non trouvé',
    });
  }

  res.json({
    success: true,
    account,
  });
});

// ----------------------
// TRANSACTIONS
// ----------------------

/**
 * GET /api/transactions/:accountId
 * Récupère les transactions d'un compte
 */
app.get('/api/transactions/:accountId', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);
  const { accountId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  // Vérifier que le compte appartient à l'utilisateur
  const userAccounts = MOCK_ACCOUNTS[userId] || [];
  const accountExists = userAccounts.some((a) => a.id === accountId);

  if (!accountExists) {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé à ce compte',
    });
  }

  const transactions = MOCK_TRANSACTIONS[accountId] || [];
  res.json({
    success: true,
    transactions,
  });
});

// ----------------------
// VIREMENTS
// ----------------------

/**
 * POST /api/transfer
 * Effectue un virement entre comptes
 * Body: { fromAccountId, toAccountId, amount }
 * 
 * Dans le système réel, ceci appellerait l'API de virement du système Tomcat
 */
app.post('/api/transfer', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);
  const { fromAccountId, toAccountId, amount } = req.body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Données de virement invalides',
    });
  }

  if (fromAccountId === toAccountId) {
    return res.status(400).json({
      success: false,
      message: 'Les comptes source et destination doivent être différents',
    });
  }

  const userAccounts = MOCK_ACCOUNTS[userId] || [];
  const fromAccount = userAccounts.find((a) => a.id === fromAccountId);
  const toAccount = userAccounts.find((a) => a.id === toAccountId);

  if (!fromAccount) {
    return res.status(403).json({
      success: false,
      message: 'Compte source non trouvé ou accès refusé',
    });
  }

  if (!toAccount) {
    return res.status(400).json({
      success: false,
      message: 'Compte de destination non trouvé',
    });
  }

  if (fromAccount.balance < amount) {
    return res.status(400).json({
      success: false,
      message: 'Solde insuffisant',
    });
  }

  // Exécuter le virement (mise à jour des soldes)
  fromAccount.balance -= amount;
  toAccount.balance += amount;

  // Mettre à jour lastActivity
  fromAccount.lastActivity = `Virement vers ${toAccount.name} -${amount.toFixed(2)}$`;
  toAccount.lastActivity = `Virement depuis ${fromAccount.name} +${amount.toFixed(2)}$`;

  // Ajouter les transactions dans l'historique
  const transactionDate = new Date().toISOString();
  const transactionId = Date.now();

  // Transaction de débit sur le compte source
  if (!MOCK_TRANSACTIONS[fromAccountId]) {
    MOCK_TRANSACTIONS[fromAccountId] = [];
  }
  MOCK_TRANSACTIONS[fromAccountId].unshift({
    id: transactionId,
    accountId: fromAccountId,
    label: `Virement vers ${toAccount.name}`,
    date: transactionDate,
    amount: -amount,
    category: 'Virement',
  });

  // Transaction de crédit sur le compte destination
  if (!MOCK_TRANSACTIONS[toAccountId]) {
    MOCK_TRANSACTIONS[toAccountId] = [];
  }
  MOCK_TRANSACTIONS[toAccountId].unshift({
    id: transactionId + 1,
    accountId: toAccountId,
    label: `Virement depuis ${fromAccount.name}`,
    date: transactionDate,
    amount: amount,
    category: 'Virement',
  });

  console.log(`[VIREMENT EFFECTUÉ] ${amount} CAD de ${fromAccountId} vers ${toAccountId}`);

  // Créer une notification
  createNotification(
    userId,
    'transfer',
    `Virement de ${amount.toFixed(2)} CAD effectué de ${fromAccount.name} vers ${toAccount.name}`,
    {
      amount,
      fromAccount: fromAccount.name,
      toAccount: toAccount.name,
      transactionId,
    }
  );

  res.json({
    success: true,
    message: `Virement de ${amount.toFixed(2)} CAD effectué avec succès`,
    transactionId: `TRF-${transactionId}`,
  });
});

// ----------------------
// NOTIFICATIONS
// ----------------------

/**
 * GET /api/notifications
 * Récupère les notifications de l'utilisateur
 */
app.get('/api/notifications', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  const userNotifications = MOCK_NOTIFICATIONS[userId] || [];
  const unreadCount = userNotifications.filter(n => !n.read).length;

  res.json({
    success: true,
    notifications: userNotifications,
    unreadCount,
  });
});

/**
 * POST /api/notifications/:notificationId/read
 * Marquer une notification comme lue
 */
app.post('/api/notifications/:notificationId/read', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);
  const { notificationId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  const userNotifications = MOCK_NOTIFICATIONS[userId] || [];
  const notification = userNotifications.find(n => n.id === notificationId);

  if (notification) {
    notification.read = true;
  }

  res.json({
    success: true,
  });
});

/**
 * POST /api/notifications/read-all
 * Marquer toutes les notifications comme lues
 */
app.post('/api/notifications/read-all', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  const userNotifications = MOCK_NOTIFICATIONS[userId] || [];
  userNotifications.forEach(n => n.read = true);

  res.json({
    success: true,
  });
});

// ----------------------
// PAIEMENT DE FACTURES
// ----------------------

/**
 * GET /api/bill-payees
 * Récupère la liste des bénéficiaires de factures
 */
app.get('/api/bill-payees', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  res.json({
    success: true,
    payees: MOCK_BILL_PAYEES,
  });
});

/**
 * POST /api/bill-payment
 * Effectue un paiement de facture
 * Body: { payeeId, fromAccountId, amount }
 */
app.post('/api/bill-payment', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserFromToken(token);
  const { payeeId, fromAccountId, amount } = req.body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Non authentifié',
    });
  }

  if (!payeeId || !fromAccountId || !amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Données de paiement invalides',
    });
  }

  const userAccounts = MOCK_ACCOUNTS[userId] || [];
  const fromAccount = userAccounts.find((a) => a.id === fromAccountId);

  if (!fromAccount) {
    return res.status(403).json({
      success: false,
      message: 'Compte source non trouvé ou accès refusé',
    });
  }

  if (fromAccount.balance < amount) {
    return res.status(400).json({
      success: false,
      message: 'Solde insuffisant',
    });
  }

  const payee = MOCK_BILL_PAYEES.find((p) => p.id === payeeId);
  if (!payee) {
    return res.status(404).json({
      success: false,
      message: 'Bénéficiaire non trouvé',
    });
  }

  // Exécuter le paiement (mise à jour du solde)
  fromAccount.balance -= amount;

  // Mettre à jour lastActivity
  fromAccount.lastActivity = `Paiement ${payee.name} -${amount.toFixed(2)}$`;

  // Ajouter la transaction dans l'historique
  const transactionDate = new Date().toISOString();
  const transactionId = Date.now();

  if (!MOCK_TRANSACTIONS[fromAccountId]) {
    MOCK_TRANSACTIONS[fromAccountId] = [];
  }
  MOCK_TRANSACTIONS[fromAccountId].unshift({
    id: transactionId,
    accountId: fromAccountId,
    label: `Paiement facture ${payee.name}`,
    date: transactionDate,
    amount: -amount,
    category: 'Facture',
  });

  console.log(`[PAIEMENT EFFECTUÉ] ${amount} CAD à ${payee.name} depuis ${fromAccountId}`);

  // Créer une notification
  createNotification(
    userId,
    'bill_payment',
    `Paiement de ${amount.toFixed(2)} CAD à ${payee.name} effectué avec succès`,
    {
      amount,
      payeeName: payee.name,
      fromAccount: fromAccount.name,
      transactionId,
    }
  );

  res.json({
    success: true,
    message: `Paiement de ${amount.toFixed(2)} CAD à ${payee.name} effectué avec succès`,
    transactionId: `BILL-${transactionId}`,
  });
});

// ============================================================================
// DÉMARRAGE DU SERVEUR
// ============================================================================

app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  BCA - Backend Prototype pour Application Bancaire Mobile');
  console.log('  Simulation d\'intégration avec système Tomcat existant');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`✓ Serveur démarré sur http://localhost:${PORT}`);
  console.log(`✓ Healthcheck: http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('Utilisateurs de test:');
  console.log('  - jean.dupont@bca.ca / demo123 (ou 123456 / demo123)');
  console.log('  - marie.lambert@bca.ca / demo456 (ou 789012 / demo456)');
  console.log('═══════════════════════════════════════════════════════════════');
});
