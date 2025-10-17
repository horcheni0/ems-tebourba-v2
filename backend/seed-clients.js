const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const clientsData = [
  {
    nom: "Ariston",
    code: "ARI001",
    email: "contact@ariston.com",
    telephone: "+216 12 345 678",
    adresse: "123 Rue de l'Industrie, Tunis",
    contactPrincipal: "Ahmed Ben Ali",
    notes: "Client principal pour les cartes électroniques",
    cartes: [
      {
        nom: "Carte Principale Ariston",
        code: "ARI-CP-001",
        description: "Carte de contrôle principal",
        specifications: "24V, 50Hz, IP65"
      },
      {
        nom: "Carte Auxiliaire Ariston",
        code: "ARI-CA-002",
        description: "Carte auxiliaire de commande",
        specifications: "12V, 60Hz, IP54"
      }
    ]
  },
  {
    nom: "Bertelli",
    code: "BER002",
    email: "info@bertelli.com",
    telephone: "+216 98 765 432",
    adresse: "456 Avenue de la Technologie, Sousse",
    contactPrincipal: "Maria Rossi",
    notes: "Spécialisé dans les composants haute précision",
    cartes: [
      {
        nom: "Carte Precision Bertelli",
        code: "BER-PR-001",
        description: "Carte de précision industrielle",
        specifications: "5V, 100Hz, IP67"
      }
    ]
  },
  {
    nom: "AVS",
    code: "AVS003",
    email: "contact@avs.com",
    telephone: "+216 71 123 456",
    adresse: "789 Zone Industrielle, Sfax",
    contactPrincipal: "Mohamed Trabelsi",
    notes: "Solutions électroniques avancées",
    cartes: [
      {
        nom: "Carte AVS Standard",
        code: "AVS-ST-001",
        description: "Carte standard AVS",
        specifications: "15V, 40Hz, IP64"
      }
    ]
  },
  {
    nom: "Ceza",
    code: "CEZ004",
    email: "info@ceza.com",
    telephone: "+216 73 456 789",
    adresse: "321 Rue des Technologies, Monastir",
    contactPrincipal: "Fatma Bouazizi",
    notes: "Fabricant de composants électroniques",
    cartes: [
      {
        nom: "Carte Ceza Pro",
        code: "CEZ-PR-001",
        description: "Carte professionnelle Ceza",
        specifications: "18V, 55Hz, IP65"
      }
    ]
  },
  {
    nom: "Elmarc",
    code: "ELM005",
    email: "contact@elmarc.com",
    telephone: "+216 74 789 012",
    adresse: "654 Boulevard Industriel, Gabès",
    contactPrincipal: "Karim Hadj Ali",
    notes: "Spécialiste en électronique industrielle",
    cartes: [
      {
        nom: "Carte Elmarc Phoenix",
        code: "ELM-PHX-001",
        description: "Carte Phoenix Elmarc",
        specifications: "22V, 60Hz, IP66"
      },
      {
        nom: "Carte Elmarc Acus",
        code: "ELM-ACU-001",
        description: "Carte Acus Elmarc",
        specifications: "16V, 45Hz, IP63"
      }
    ]
  },
  {
    nom: "Esse-Ti",
    code: "EST006",
    email: "info@esse-ti.com",
    telephone: "+216 75 234 567",
    adresse: "987 Parc Technologique, Bizerte",
    contactPrincipal: "Sonia Ben Salem",
    notes: "Solutions technologiques innovantes",
    cartes: [
      {
        nom: "Carte Esse-Ti Standard",
        code: "EST-ST-001",
        description: "Carte standard Esse-Ti",
        specifications: "20V, 50Hz, IP65"
      }
    ]
  },
  {
    nom: "Faber",
    code: "FAB007",
    email: "contact@faber.com",
    telephone: "+216 76 345 678",
    adresse: "147 Zone d'Activité, Nabeul",
    contactPrincipal: "Riadh Mejri",
    notes: "Fabricant d'équipements électroniques",
    cartes: [
      {
        nom: "Carte Faber Elite",
        code: "FAB-ELT-001",
        description: "Carte Elite Faber",
        specifications: "25V, 65Hz, IP67"
      }
    ]
  },
  {
    nom: "Fasar",
    code: "FAS008",
    email: "info@fasar.com",
    telephone: "+216 77 456 789",
    adresse: "258 Rue de l'Innovation, Kairouan",
    contactPrincipal: "Amina Gharbi",
    notes: "Solutions électroniques sur mesure",
    cartes: [
      {
        nom: "Carte Fasar Custom",
        code: "FAS-CUS-001",
        description: "Carte personnalisée Fasar",
        specifications: "19V, 48Hz, IP64"
      }
    ]
  },
  {
    nom: "Gewis",
    code: "GEW009",
    email: "contact@gewis.com",
    telephone: "+216 78 567 890",
    adresse: "369 Avenue Technologique, Médenine",
    contactPrincipal: "Tarek Ben Ahmed",
    notes: "Technologies électroniques avancées",
    cartes: [
      {
        nom: "Carte Gewis Advanced",
        code: "GEW-ADV-001",
        description: "Carte avancée Gewis",
        specifications: "21V, 52Hz, IP66"
      }
    ]
  },
  {
    nom: "Imagro",
    code: "IMG010",
    email: "info@imagro.com",
    telephone: "+216 79 678 901",
    adresse: "741 Complexe Industriel, Gafsa",
    contactPrincipal: "Leila Mansouri",
    notes: "Systèmes électroniques industriels",
    cartes: [
      {
        nom: "Carte Imagro Industrial",
        code: "IMG-IND-001",
        description: "Carte industrielle Imagro",
        specifications: "23V, 58Hz, IP67"
      }
    ]
  },
  {
    nom: "Innotec",
    code: "INN011",
    email: "contact@innotec.com",
    telephone: "+216 70 789 012",
    adresse: "852 Parc d'Innovation, Tozeur",
    contactPrincipal: "Nabil Kouki",
    notes: "Innovation en électronique",
    cartes: [
      {
        nom: "Carte Innotec Innovation",
        code: "INN-INV-001",
        description: "Carte innovation Innotec",
        specifications: "17V, 42Hz, IP65"
      }
    ]
  },
  {
    nom: "Phoenix Silver",
    code: "PHX012",
    email: "info@phoenixsilver.com",
    telephone: "+216 72 890 123",
    adresse: "963 Zone Technologique, Sidi Bouzid",
    contactPrincipal: "Hedi Cherni",
    notes: "Solutions électroniques premium",
    cartes: [
      {
        nom: "Carte Phoenix Silver Premium",
        code: "PHX-PRM-001",
        description: "Carte premium Phoenix Silver",
        specifications: "26V, 70Hz, IP68"
      },
      {
        nom: "Carte Phoenix Silver Standard",
        code: "PHX-STD-001",
        description: "Carte standard Phoenix Silver",
        specifications: "24V, 60Hz, IP66"
      }
    ]
  }
];

async function seedClients() {
  try {
    console.log('🌱 Seeding clients...');

    // Clear existing clients and cards
    await prisma.clientCard.deleteMany();
    await prisma.client.deleteMany();

    console.log('🗑️  Cleared existing clients and cards');

    // Create clients with their cards
    for (const clientData of clientsData) {
      const { cartes, ...clientInfo } = clientData;
      
      const client = await prisma.client.create({
        data: {
          ...clientInfo,
          cartes: {
            create: cartes
          }
        },
        include: {
          cartes: true
        }
      });

      console.log(`✅ Created client: ${client.nom} with ${client.cartes.length} cards`);
    }

    console.log('🎉 Seeding completed successfully!');
    
    // Display summary
    const totalClients = await prisma.client.count();
    const totalCards = await prisma.clientCard.count();
    
    console.log(`📊 Summary: ${totalClients} clients, ${totalCards} cards`);
    
  } catch (error) {
    console.error('❌ Error seeding clients:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedClients()
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
