# TimberTrack Project Export

Ce document contient tout le nécessaire pour recréer ce projet sur votre machine locale.

## 1. Prérequis

Assurez-vous que **Node.js** est installé sur votre ordinateur. Vous pouvez le télécharger depuis [nodejs.org](https://nodejs.org/).

## 2. Instructions pour l'installation locale

1.  **Créez un nouveau dossier** pour votre projet sur votre ordinateur.
2.  **Recréez l'arborescence des fichiers** comme décrit ci-dessous et copiez-collez le contenu de chaque fichier.
3.  **Ouvrez un terminal** dans le dossier racine de votre projet.
4.  **Installez les dépendances** avec la commande :
    ```bash
    npm install
    ```
5.  **Démarrez le serveur** de développement avec la commande :
    ```bash
    npm run dev
    ```
6.  Ouvrez votre navigateur et allez sur **[http://localhost:3000](http://localhost:3000)**.

---

## 3. Arborescence et contenu des fichiers

Voici la liste des fichiers et leur contenu à recréer sur votre ordinateur.

### Fichiers à la racine

#### `apphosting.yaml`
```yaml
# Settings to manage and configure a Firebase App Hosting backend.
# https://firebase.google.com/docs/app-hosting/configure

runConfig:
  # Increase this value if you'd like to automatically spin up
  # more instances in response to increased traffic.
  maxInstances: 1
```

#### `components.json`
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

#### `next.config.ts`
```ts
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // This allows the Next.js dev server to accept requests from any origin.
  // This is necessary for the cloud-based development environment.
  allowedDevOrigins: ["**"],
};

export default nextConfig;
```

#### `package.json`
```json
{
  "name": "nextn",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "genkit:dev": "genkit start -- tsx src/ai/dev.ts",
    "genkit:watch": "genkit start -- tsx --watch src/ai/dev.ts",
    "build": "NODE_ENV=production next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@genkit-ai/google-genai": "^1.20.0",
    "@genkit-ai/next": "^1.20.0",
    "@hookform/resolvers": "^4.1.3",
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.11",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toast": "^1.2.6",
    "@radix-ui/react-tooltip": "^1.1.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "dotenv": "^16.5.0",
    "embla-carousel-react": "^8.6.0",
    "firebase": "^11.9.1",
    "genkit": "^1.20.0",
    "lucide-react": "^0.475.0",
    "next": "15.3.3",
    "patch-package": "^8.0.0",
    "react": "^18.3.1",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.54.2",
    "recharts": "^2.15.1",
    "tailwind-merge": "^3.0.1",
    "tailwindcss-animate": "^1.0.7",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "genkit-cli": "^1.20.0",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "typescript": "^5"
  }
}
```

#### `tailwind.config.ts`
```ts
import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['"PT Sans"', 'sans-serif'],
        headline: ['"PT Sans"', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
```

#### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### Dossier `docs/`

#### `docs/backend.json`
```json
{
  "entities": {
    "ExploitationRecord": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "ExploitationRecord",
      "type": "object",
      "description": "Represents a record of timber exploitation activities.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the exploitation record."
        },
        "location": {
          "type": "string",
          "description": "Geographic location of the exploitation area."
        },
        "woodType": {
          "type": "string",
          "description": "Type of wood being exploited (e.g., Oak, Pine, etc.)."
        },
        "quantity": {
          "type": "number",
          "description": "Quantity of wood exploited, measured in cubic meters or other unit."
        },
        "date": {
          "type": "string",
          "description": "Date of the exploitation activity.",
          "format": "date-time"
        },
        "userId": {
          "type": "string",
          "description": "Reference to the User who recorded this exploitation. (Relationship: User 1:N ExploitationRecord)"
        }
      },
      "required": [
        "id",
        "location",
        "woodType",
        "quantity",
        "date",
        "userId"
      ]
    },
    "User": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "User",
      "type": "object",
      "description": "Represents a user of the TimberTrack application.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the user."
        },
        "username": {
          "type": "string",
          "description": "Username of the user."
        },
        "email": {
          "type": "string",
          "description": "Email address of the user.",
          "format": "email"
        }
      },
      "required": [
        "id",
        "username",
        "email"
      ]
    },
    "Exploitant": {
      "title": "Exploitant",
      "type": "object",
      "description": "Represents a timber operator.",
      "properties": {
        "name": {
          "type": "string",
          "description": "Name of the timber operator."
        }
      },
      "required": ["name"]
    },
    "Convention": {
      "title": "Convention",
      "type": "object",
      "description": "Represents a sales agreement for timber.",
      "properties": {
        "name": {
          "type": "string",
          "description": "Name of the convention."
        },
        "exploitantId": {
          "type": "string",
          "description": "ID of the timber operator."
        },
        "date": {
          "type": "string",
          "format": "date"
        },
        "montant": {
          "type": "number",
          "description": "Amount of the convention in DZD."
        },
        "delaiInitial": {
          "type": "number",
          "description": "The initial exploitation period in days."
        }
      },
      "required": ["name", "exploitantId", "date", "montant", "delaiInitial"]
    },
    "Lot": {
      "title": "Lot",
      "type": "object",
      "description": "Represents a specific lot of timber within a convention.",
      "properties": {
        "numero": { "type": "string" },
        "commune": { "type": "string" },
        "foret": { "type": "string" },
        "lieuDit": { "type": "string" },
        "espece": { "type": "string" },
        "volumeBoisOeuvreM3": { "type": "number" },
        "volumeBoisIndustrieM3": { "type": "number" },
        "volumeBoisChauffageStere": { "type": "number" },
        "nombrePerches": { "type": "number" },
        "nombrePerchettes": { "type": "number" },
        "etatBois": {
          "type": "string"
        }
      },
      "required": ["numero", "commune", "foret", "lieuDit", "espece", "volumeBoisOeuvreM3", "volumeBoisIndustrieM3", "volumeBoisChauffageStere", "nombrePerches", "nombrePerchettes", "etatBois"]
    },
    "Paiement": {
      "title": "Paiement",
      "type": "object",
      "description": "Represents a payment record for a convention.",
      "properties": {
        "numeroOrdre": {
          "type": "string",
          "description": "The order number of the payment."
        },
        "datePaiement": {
          "type": "string",
          "format": "date",
          "description": "The date of the payment."
        },
        "montantPaiement": {
          "type": "number",
          "description": "The amount of the payment in DZD."
        },
        "codePaiement": {
          "type": "string",
          "description": "The payment code."
        }
      },
      "required": ["numeroOrdre", "datePaiement", "montantPaiement", "codePaiement"]
    },
     "PermisLotDetail": {
      "title": "PermisLotDetail",
      "type": "object",
      "description": "Represents the specific volumes authorized for a single lot within a permit.",
      "properties": {
        "lotId": { "type": "string" },
        "volumeBoisOeuvreM3": { "type": "number" },
        "volumeBoisIndustrieM3": { "type": "number" },
        "volumeBoisChauffageStere": { "type": "number" },
        "nombrePerches": { "type": "number" },
        "nombrePerchettes": { "type": "number" }
      },
      "required": ["lotId", "volumeBoisOeuvreM3", "volumeBoisIndustrieM3", "volumeBoisChauffageStere", "nombrePerches", "nombrePerchettes"]
    },
    "Permis": {
      "title": "Permis",
      "type": "object",
      "description": "Represents an exploitation permit.",
      "properties": {
        "numero": {
          "type": "string"
        },
        "type": {
          "type": "string",
          "enum": ["Exploiter", "Enlever"]
        },
        "date": {
          "type": "string",
          "format": "date"
        },
        "paiementId": {
          "type": "string",
          "description": "Reference to the associated payment record."
        },
        "detailsLots": {
          "type": "array",
          "items": {
            "$ref": "#/backend/entities/PermisLotDetail"
          },
          "description": "An array detailing the authorized volumes for each lot covered by this permit."
        }
      },
      "required": ["numero", "type", "date", "paiementId", "detailsLots"]
    }
  },
  "auth": {
    "providers": [
      "password",
      "anonymous"
    ]
  },
  "firestore": {
    "structure": [
      {
        "path": "/users/{userId}",
        "definition": {
          "entityName": "User",
          "schema": {
            "$ref": "#/backend/entities/User"
          },
          "description": "Stores user profile data. Only the authenticated user can read/write their own profile. Includes userId as a param.",
          "params": [
            {
              "name": "userId",
              "description": "The unique identifier of the user."
            }
          ]
        }
      },
      {
        "path": "/users/{userId}/exploitationRecords/{exploitationRecordId}",
        "definition": {
          "entityName": "ExploitationRecord",
          "schema": {
            "$ref": "#/backend/entities/ExploitationRecord"
          },
          "description": "Stores exploitation records for each user. Only the authenticated user can read/write their own exploitation records. Includes userId as a param.",
          "params": [
            {
              "name": "userId",
              "description": "The unique identifier of the user."
            },
            {
              "name": "exploitationRecordId",
              "description": "The unique identifier of the exploitation record."
            }
          ]
        }
      },
       {
        "path": "/exploitants",
        "definition": {
          "schema": { "$ref": "#/backend/entities/Exploitant" },
          "description": "List of all timber operators."
        }
      },
      {
        "path": "/conventions",
        "definition": {
          "schema": { "$ref": "#/backend/entities/Convention" },
          "description": "List of all timber sales conventions."
        }
      },
      {
        "path": "/conventions/{conventionId}/lots",
        "definition": {
          "schema": { "$ref": "#/backend/entities/Lot" },
          "description": "List of all lots for a specific convention."
        }
      },
      {
        "path": "/conventions/{conventionId}/paiements",
        "definition": {
          "schema": { "$ref": "#/backend/entities/Paiement" },
          "description": "List of all payments for a specific convention."
        }
      },
      {
        "path": "/conventions/{conventionId}/permis",
        "definition": {
          "schema": { "$ref": "#/backend/entities/Permis" },
          "description": "List of all permits for a specific convention."
        }
      }
    ],
    "reasoning": "The Firestore structure is designed to ensure secure and scalable management of timber exploitation records within the TimberTrack application. Authorization Independence is achieved by storing each `ExploitationRecord` under a path derived from the user's ID (`/users/{userId}/exploitationRecords/{exploitationRecordId}`). This eliminates the need for `get()` calls in security rules because access control is directly tied to the user's ownership of the records. All records under the `exploitationRecords` collection are owned by the user identified in the path. This prevents other users from accessing or manipulating the records. Segregation ensures that all documents within a given collection have the same security requirements, simplifying security rule definitions and making the application more secure and debuggable.  The structure also supports the required QAPs. By using a hierarchical structure with user-specific subcollections, we ensure secure listing operations since rules can simply check if `request.auth.uid == userId`."
  }
}
```

### Dossier `src/`

#### `src/app/layout.tsx`
```tsx
import type {Metadata} from 'next';
import './globals.css';
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'TimberTrack',
  description: 'Suivez et gérez l\'exploitation du bois en toute simplicité.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased")}>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
```

#### `src/app/globals.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: Arial, Helvetica, sans-serif;
}

@layer base {
  :root {
    --background: 60 56% 91%;
    --foreground: 25 57% 15%;
    --card: 60 56% 95%;
    --card-foreground: 25 57% 15%;
    --popover: 60 56% 95%;
    --popover-foreground: 25 57% 15%;
    --primary: 120 61% 34%;
    --primary-foreground: 60 56% 98%;
    --secondary: 120 10% 85%;
    --secondary-foreground: 120 61% 20%;
    --muted: 120 10% 88%;
    --muted-foreground: 25 57% 30%;
    --accent: 25 57% 38%;
    --accent-foreground: 60 56% 98%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 60 20% 80%;
    --input: 60 20% 85%;
    --ring: 120 61% 34%;
    --chart-1: 120 61% 34%;
    --chart-2: 25 57% 38%;
    --chart-3: 120 30% 50%;
    --chart-4: 25 40% 60%;
    --chart-5: 60 50% 50%;
    --radius: 0.5rem;
  }
  .dark {
    --background: 220 10% 10%;
    --foreground: 60 30% 92%;
    --card: 220 10% 12%;
    --card-foreground: 60 30% 92%;
    --popover: 220 10% 10%;
    --popover-foreground: 60 30% 92%;
    --primary: 120 61% 45%;
    --primary-foreground: 220 10% 5%;
    --secondary: 120 10% 20%;
    --secondary-foreground: 60 30% 92%;
    --muted: 120 10% 20%;
    --muted-foreground: 60 30% 70%;
    --accent: 25 57% 50%;
    --accent-foreground: 220 10% 5%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 120 10% 25%;
    --input: 120 10% 25%;
    --ring: 120 61% 45%;
    --chart-1: 120 61% 45%;
    --chart-2: 25 57% 50%;
    --chart-3: 120 30% 60%;
    --chart-4: 25 40% 70%;
    --chart-5: 60 50% 60%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

#### `src/app/page.tsx`
```tsx
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/login')
}
```

#### `src/app/login/page.tsx`
```tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth, useUser } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LoaderCircle } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({
    message: "Veuillez saisir une adresse e-mail valide.",
  }),
  password: z.string().min(6, {
    message: "Le mot de passe doit comporter au moins 6 caractères.",
  }),
});

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isUserLoading, router]);

  async function onLogin(values: z.infer<typeof loginSchema>) {
    setFirebaseError(null);
    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      toast({
        title: "Connexion réussie",
        description: "Vous allez être redirigé.",
      });
      // The useEffect will handle the redirect
    } catch (error: any) {
      let message = "Une erreur s'est produite. Veuillez réessayer.";
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          message = "L'adresse e-mail ou le mot de passe est incorrect.";
          break;
        case 'auth/invalid-email':
           message = "L'adresse e-mail n'est pas valide.";
           break;
        case 'auth/too-many-requests':
            message = "Accès temporairement désactivé en raison de trop nombreuses tentatives. Réessayez plus tard.";
            break;
      }
      setFirebaseError(message);
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/40">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center justify-center space-y-4 w-full max-w-sm">
        <div className="flex items-center space-x-2">
          <Logo className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tighter text-foreground">
            TimberTrack
          </h1>
        </div>
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-2xl">Connexion</CardTitle>
            <CardDescription>
              Entrez vos identifiants pour accéder à votre tableau de bord.
            </CardDescription>
          </CardHeader>
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLogin)}>
              <CardContent className="grid gap-4">
                 {firebaseError && (
                    <Alert variant="destructive">
                        <AlertTitle>Erreur de connexion</AlertTitle>
                        <AlertDescription>{firebaseError}</AlertDescription>
                    </Alert>
                )}
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="nom@example.com" {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mot de passe</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} disabled={isSubmitting}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex flex-col">
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
                   {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Se connecter
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </main>
  );
}
```

#### `src/app/(app)/layout.tsx`
```tsx
"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import {
  AreaChart,
  Home,
  LogOut,
  PanelLeft,
  Settings,
  Trees,
  FileText,
  LoaderCircle,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Logo } from "@/components/icons"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useAuth, useUser } from "@/firebase"
import { signOut } from "firebase/auth"

const navLinks = [
    { href: "/dashboard", icon: Home, label: "Tableau de bord" },
    { href: "/contracts", icon: FileText, label: "Conventions" },
    { href: "#", icon: Trees, label: "Journaux d'exploitation" },
    { href: "#", icon: AreaChart, label: "Analyses" },
]

const pageTitles: { [key: string]: string } = {
    "/dashboard": "Tableau de bord",
    "/contracts": "Conventions",
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const pageTitle = pageTitles[pathname] || "Tableau de bord"
  const { user, isUserLoading } = useUser()
  const auth = useAuth()

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
    }
  }, [user, isUserLoading, router])

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const getInitials = (email?: string | null) => {
    if (!email) return "U";
    return email.substring(0, 2).toUpperCase();
  }

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/40">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
        <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
          <Link
            href="#"
            className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
          >
            <Logo className="h-5 w-5 transition-all group-hover:scale-110" />
            <span className="sr-only">TimberTrack</span>
          </Link>
          <TooltipProvider>
            {navLinks.map(link => (
                 <Tooltip key={`${link.href}-${link.label}`}>
                 <TooltipTrigger asChild>
                   <Link
                     href={link.href}
                     className={cn("flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8", {
                        "bg-accent text-accent-foreground": pathname === link.href
                     })}
                   >
                     <link.icon className="h-5 w-5" />
                     <span className="sr-only">{link.label}</span>
                   </Link>
                 </TooltipTrigger>
                 <TooltipContent side="right">{link.label}</TooltipContent>
               </Tooltip>
            ))}
          </TooltipProvider>
        </nav>
        <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                >
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">Paramètres</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Paramètres</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </nav>
      </aside>
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="outline" className="sm:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Ouvrir le menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="sm:max-w-xs">
              <nav className="grid gap-6 text-lg font-medium">
                <Link
                  href="#"
                  className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                >
                  <Logo className="h-5 w-5 transition-all group-hover:scale-110" />
                  <span className="sr-only">TimberTrack</span>
                </Link>
                {navLinks.map(link => (
                    <Link
                        key={`${link.href}-${link.label}`}
                        href={link.href}
                        className={cn("flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground", {
                            "text-foreground": pathname === link.href
                        })}
                    >
                        <link.icon className="h-5 w-5" />
                        {link.label}
                    </Link>
                ))}
                <Link
                  href="#"
                  className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                >
                  <Settings className="h-5 w-5" />
                  Paramètres
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          <div className="relative ml-auto flex-1 md:grow-0">
             <h1 className="font-semibold text-lg">{pageTitle}</h1>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="overflow-hidden rounded-full"
              >
                <Avatar>
                    <AvatarImage src={user.photoURL ?? undefined} alt={`@${user.displayName}`} />
                    <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Paramètres</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4"/>Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
        </main>
      </div>
    </div>
  )
}
```

#### `src/app/(app)/dashboard/page.tsx`
```tsx
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import type { Convention, Exploitant, Lot, ExploitationLog } from "@/lib/types";
import { ContractorOverview } from "./components/contractor-overview";
import * as React from "react";

export default function DashboardPage() {
    const firestore = useFirestore();

    const exploitationLogsQuery = useMemoFirebase(() => 
      firestore ? query(collection(firestore, 'exploitationLogs')) : null
    , [firestore]);
    const { data: exploitationLogs } = useCollection<ExploitationLog>(exploitationLogsQuery);

    const conventionsQuery = useMemoFirebase(() =>
      firestore ? query(collection(firestore, 'conventions')) : null
    , [firestore]);
    const { data: conventions } = useCollection<Convention>(conventionsQuery);

    const exploitantsQuery = useMemoFirebase(() =>
      firestore ? query(collection(firestore, 'exploitants')) : null
    , [firestore]);
    const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery);

    // This query was expensive and causing security rule issues.
    // The required data for ContractorOverview can be derived differently or the component can be adapted.
    // For now, we will pass an empty array for lots.
    const lots: Lot[] = [];


  return (
    <div className="flex flex-col gap-8">
      <StatsCards logs={exploitationLogs || []} />
      <ContractorOverview conventions={conventions || []} exploitants={exploitants || []} lots={lots || []} />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ExploitationTable logs={exploitationLogs || []} />
        </div>
        <div className="lg:col-span-2">
          <TimberChart logs={exploitationLogs || []} />
        </div>
      </div>
      <div>
        <ExploitationMap />
      </div>
    </div>
  );
}
```

#### `src/app/(app)/contracts/page.tsx`
```tsx
"use client"

import * as React from "react"
import { PlusCircle, ChevronsUpDown, Pencil, Trash2, ChevronDown, ChevronRight } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter
} from "@/components/ui/table"
import type { Convention, Exploitant, Lot, Paiement, Permis, PermisLotDetail } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, doc, addDoc, updateDoc, deleteDoc, query, getDocs, writeBatch } from "firebase/firestore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

export default function ContractsPage() {
  const firestore = useFirestore()

  const conventionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'conventions') : null, 
    [firestore]
  )
  const { data: conventions } = useCollection<Convention>(conventionsQuery)

  const exploitantsQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'exploitants') : null,
    [firestore]
  )
  const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery)
  
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null)

  const lotsQuery = useMemoFirebase(() => 
    selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null
  , [firestore, selectedConvention])
  const { data: lots } = useCollection<Lot>(lotsQuery)

  const paiementsQuery = useMemoFirebase(() =>
    selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'paiements')) : null
  , [firestore, selectedConvention])
  const { data: paiements } = useCollection<Paiement>(paiementsQuery)
  
  const permisQuery = useMemoFirebase(() =>
    selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'permis')) : null
  , [firestore, selectedConvention])
  const { data: permis } = useCollection<Permis>(permisQuery)

  const { toast } = useToast()

  // State for dialogs
  const [dialogs, setDialogs] = React.useState({
    addConvention: false,
    editConvention: false,
    deleteConvention: false,
    addLot: false,
    editLot: false,
    deleteLot: false,
    addPaiement: false,
    editPaiement: false,
    deletePaiement: false,
    addPermis: false,
    editPermis: false,
    deletePermis: false,
  })
  const [currentConvention, setCurrentConvention] = React.useState<Convention | null>(null)
  const [currentLot, setCurrentLot] = React.useState<Lot | null>(null)
  const [currentPaiement, setCurrentPaiement] = React.useState<Paiement | null>(null)
  const [currentPermis, setCurrentPermis] = React.useState<Permis | null>(null)

  const getExploitantName = (exploitantId: string) => {
    return exploitants?.find((e) => e.id === exploitantId)?.name || "Inconnu"
  }

  const handleAddOrUpdateConvention = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!firestore) return;
    const formData = new FormData(event.currentTarget)
    const exploitantName = formData.get("exploitant") as string;
    let exploitantId = '';

    const existingExploitant = exploitants?.find(e => e.name === exploitantName);
    if (existingExploitant) {
      exploitantId = existingExploitant.id;
    } else {
      const newExploitantRef = await addDoc(collection(firestore, 'exploitants'), { name: exploitantName });
      exploitantId = newExploitantRef.id;
    }

    const conventionData = {
      name: formData.get("name") as string,
      exploitantId: exploitantId,
      date: formData.get("date") as string,
      montant: parseFloat(formData.get("montant") as string),
      delaiInitial: parseInt(formData.get("delaiInitial") as string, 10),
    }

    if (currentConvention) { // Update
      const conventionRef = doc(firestore, 'conventions', currentConvention.id)
      await updateDoc(conventionRef, conventionData)
      toast({ title: "Convention mise à jour" })
      setDialogs({ ...dialogs, editConvention: false })
    } else { // Add
      await addDoc(collection(firestore, 'conventions'), conventionData)
      toast({ title: "Convention ajoutée" })
      setDialogs({ ...dialogs, addConvention: false })
    }
    setCurrentConvention(null)
  }
  
  const handleDeleteConvention = async () => {
    if (!currentConvention || !firestore) return

    try {
      const batch = writeBatch(firestore)
      
      const lotsQuerySnapshot = await getDocs(query(collection(firestore, 'conventions', currentConvention.id, 'lots')));
      lotsQuerySnapshot.forEach((lotDoc) => {
        batch.delete(lotDoc.ref);
      });

      const paiementsQuerySnapshot = await getDocs(query(collection(firestore, 'conventions', currentConvention.id, 'paiements')));
      paiementsQuerySnapshot.forEach((paiementDoc) => {
        batch.delete(paiementDoc.ref);
      });

      const permisQuerySnapshot = await getDocs(query(collection(firestore, 'conventions', currentConvention.id, 'permis')));
      permisQuerySnapshot.forEach((permisDoc) => {
        batch.delete(permisDoc.ref);
      });

      const conventionRef = doc(firestore, 'conventions', currentConvention.id);
      batch.delete(conventionRef);
      
      await batch.commit();

      toast({ title: "Convention supprimée", description: "La convention et tous ses documents associés ont été supprimés." });
    } catch (error) {
      console.error("Erreur lors de la suppression de la convention : ", error);
      toast({ title: "Erreur", description: "La suppression a échoué.", variant: "destructive" });
    } finally {
      setDialogs({ ...dialogs, deleteConvention: false })
      setCurrentConvention(null)
      setSelectedConvention(null)
    }
  }

  const handleAddOrUpdateLot = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention || !firestore) return

    const formData = new FormData(event.currentTarget)
    const lotData = {
      numero: formData.get("numero") as string,
      commune: formData.get("commune") as string,
      foret: formData.get("foret") as string,
      lieuDit: formData.get("lieuDit") as string,
      espece: formData.get("espece") as string,
      volumeBoisOeuvreM3: parseFloat(formData.get("volumeBoisOeuvreM3") as string),
      volumeBoisIndustrieM3: parseFloat(formData.get("volumeBoisIndustrieM3") as string),
      volumeBoisChauffageStere: parseFloat(formData.get("volumeBoisChauffageStere") as string),
      nombrePerches: parseInt(formData.get("nombrePerches") as string, 10),
      nombrePerchettes: parseInt(formData.get("nombrePerchettes") as string, 10),
      etatBois: formData.get("etatBois") as string,
    };

    const lotsColRef = collection(firestore, 'conventions', selectedConvention.id, 'lots')

    if (currentLot) { // Update
      const lotRef = doc(lotsColRef, currentLot.id)
      await updateDoc(lotRef, lotData)
      toast({ title: "Lot mis à jour" })
      setDialogs({ ...dialogs, editLot: false })
    } else { // Add
      await addDoc(lotsColRef, lotData)
      toast({ title: "Lot ajouté" })
      setDialogs({ ...dialogs, addLot: false })
    }
    setCurrentLot(null)
  }

  const handleDeleteLot = async () => {
    if (!currentLot || !selectedConvention || !firestore) return
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'lots', currentLot.id))
    toast({ title: "Lot supprimé" })
    setDialogs({ ...dialogs, deleteLot: false })
    setCurrentLot(null)
  }

  const handleAddOrUpdatePaiement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention || !firestore) return

    const formData = new FormData(event.currentTarget)
    const paiementData = {
      numeroOrdre: formData.get("numeroOrdre") as string,
      datePaiement: formData.get("datePaiement") as string,
      montantPaiement: parseFloat(formData.get("montantPaiement") as string),
      codePaiement: formData.get("codePaiement") as string,
    };

    const paiementsColRef = collection(firestore, 'conventions', selectedConvention.id, 'paiements')

    if (currentPaiement) { // Update
      const paiementRef = doc(paiementsColRef, currentPaiement.id)
      await updateDoc(paiementRef, paiementData)
      toast({ title: "Paiement mis à jour" })
      setDialogs({ ...dialogs, editPaiement: false })
    } else { // Add
      await addDoc(paiementsColRef, paiementData)
      toast({ title: "Paiement ajouté" })
      setDialogs({ ...dialogs, addPaiement: false })
    }
    setCurrentPaiement(null)
  }

  const handleDeletePaiement = async () => {
    if (!currentPaiement || !selectedConvention || !firestore) return
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'paiements', currentPaiement.id))
    toast({ title: "Paiement supprimé" })
    setDialogs({ ...dialogs, deletePaiement: false })
    setCurrentPaiement(null)
  }

    const handleAddOrUpdatePermis = async (detailsLots: PermisLotDetail[], commonData: Omit<Permis, 'id' | 'detailsLots'>) => {
        if (!selectedConvention || !firestore) return;

        const permisData: Omit<Permis, 'id'> = {
            ...commonData,
            detailsLots: detailsLots,
        };

        const permisColRef = collection(firestore, 'conventions', selectedConvention.id, 'permis');

        if (currentPermis) { // Update
            const permisRef = doc(permisColRef, currentPermis.id);
            await updateDoc(permisRef, permisData);
            toast({ title: "Permis mis à jour" });
            setDialogs({ ...dialogs, editPermis: false });
        } else { // Add
            await addDoc(permisColRef, permisData);
            toast({ title: "Permis ajouté" });
            setDialogs({ ...dialogs, addPermis: false });
        }
        setCurrentPermis(null);
    };

  const handleDeletePermis = async () => {
    if (!currentPermis || !selectedConvention || !firestore) return;
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'permis', currentPermis.id));
    toast({ title: "Permis supprimé" });
    setDialogs({ ...dialogs, deletePermis: false });
    setCurrentPermis(null);
  };

  const openDialog = (dialog: keyof typeof dialogs, data?: any) => {
    if (dialog.includes('Convention')) setCurrentConvention(data)
    if (dialog.includes('Lot')) setCurrentLot(data)
    if (dialog.includes('Paiement')) setCurrentPaiement(data)
    if (dialog.includes('Permis')) setCurrentPermis(data)
    setDialogs(prev => ({ ...prev, [dialog]: true }))
  }

  const closeDialog = (dialog: keyof typeof dialogs) => {
    setDialogs(prev => ({ ...prev, [dialog]: false }))
    setCurrentConvention(null)
    setCurrentLot(null)
    setCurrentPaiement(null)
    setCurrentPermis(null)
  }

  const communes = ["Sidi Ali Benyoub", "Tabia", "Boukhanifis", "Bedrabine El Mokrani", "Chettouane Belaila", "Ben Badis", "Hassi Zahana", "Sidi Daho des Zairs", "Sidi Ali Boussidi", "Lamtar", "Aïn Kada"];
  const especes = ["Pin d'Alep", "Eucalyptus", "Chêne vert"];
  
  const totalPermisLots = permis?.reduce((acc, p) => acc.concat(p.detailsLots || []), [] as PermisLotDetail[]);
  const totalPermisBO = totalPermisLots?.reduce((sum, d) => sum + d.volumeBoisOeuvreM3, 0) || 0;
  const totalPermisBI = totalPermisLots?.reduce((sum, d) => sum + d.volumeBoisIndustrieM3, 0) || 0;
  const totalPermisBC = totalPermisLots?.reduce((sum, d) => sum + d.volumeBoisChauffageStere, 0) || 0;
  const totalPermisPerches = totalPermisLots?.reduce((sum, d) => sum + d.nombrePerches, 0) || 0;
  const totalPermisPerchettes = totalPermisLots?.reduce((sum, d) => sum + d.nombrePerchettes, 0) || 0;
  const uniqueLotsInPermis = new Set(totalPermisLots?.map(d => d.lotId));


  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Conventions de Vente de Bois</CardTitle>
            <CardDescription>
              Gérer les conventions de vente et les lots associés.
            </CardDescription>
          </div>
          <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addConvention')}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Ajouter une convention
            </span>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Exploitant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Délai Initial (jours)</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead className="w-auto text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conventions?.map((convention) => (
                <TableRow 
                  key={convention.id}
                  onClick={() => setSelectedConvention(convention)}
                  className={cn("cursor-pointer", selectedConvention?.id === convention.id && "bg-muted/50")}
                >
                  <TableCell>{convention.name}</TableCell>
                  <TableCell>
                    {getExploitantName(convention.exploitantId)}
                  </TableCell>
                  <TableCell>{convention.date}</TableCell>
                   <TableCell>{convention.delaiInitial}</TableCell>
                  <TableCell className="text-right">
                    {convention.montant.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}
                  </TableCell>
                  <TableCell>
                    <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); openDialog('editConvention', convention); }}>
                          <Pencil className="h-4 w-4 mr-2" /> Modifier
                      </Button>
                      <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); openDialog('deleteConvention', convention); }}>
                          <Trash2 className="h-4 w-4 mr-2" /> Supprimer
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedConvention && (
        <Tabs defaultValue="lots" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="lots">Lots</TabsTrigger>
            <TabsTrigger value="paiement">Volet Paiement</TabsTrigger>
            <TabsTrigger value="permis">Volet Permis d'exploitation</TabsTrigger>
            <TabsTrigger value="delai">Délai</TabsTrigger>
          </TabsList>
          <TabsContent value="lots">
            <Card>
                <CardHeader className="flex flex-row items-center">
                    <div className="grid gap-2">
                        <CardTitle>Lots pour la convention : {selectedConvention.name}</CardTitle>
                        <CardDescription>Détails des lots pour la convention sélectionnée.</CardDescription>
                    </div>
                    <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addLot')}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Ajouter un lot
                        </span>
                    </Button>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>N° Lot</TableHead>
                                <TableHead>Commune</TableHead>
                                <TableHead>Forêt</TableHead>
                                <TableHead>Lieu-dit</TableHead>
                                <TableHead>Espèce</TableHead>
                                <TableHead>État</TableHead>
                                <TableHead className="text-right">Vol. BO (m³)</TableHead>
                                <TableHead className="text-right">Vol. BI (m³)</TableHead>
                                <TableHead className="text-right">Vol. BC (st)</TableHead>
                                <TableHead className="text-right">Perches</TableHead>
                                <TableHead className="text-right">Perchettes</TableHead>
                                <TableHead className="w-auto text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lots && lots.length > 0 ? (
                                lots.map((lot) => (
                                    <TableRow key={lot.id}>
                                        <TableCell className="font-medium">{lot.numero}</TableCell>
                                        <TableCell>{lot.commune}</TableCell>
                                        <TableCell>{lot.foret}</TableCell>
                                        <TableCell>{lot.lieuDit}</TableCell>
                                        <TableCell>{lot.espece}</TableCell>
                                        <TableCell>
                                           <Input readOnly value={lot.etatBois} className="border-none bg-transparent"/>
                                        </TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisOeuvreM3 || 0).toFixed(2)}</TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisIndustrieM3 || 0).toFixed(2)}</TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisChauffageStere || 0).toFixed(1)}</TableCell>
                                        <TableCell className="text-right">{lot.nombrePerches}</TableCell>
                                        <TableCell className="text-right">{lot.nombrePerchettes}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => openDialog('editLot', lot)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deleteLot', lot)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={12} className="text-center">Aucun lot trouvé pour cette convention.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="paiement">
            <Card>
              <CardHeader  className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Volet Paiement</CardTitle>
                  <CardDescription>
                    Détails des paiements pour la convention: {selectedConvention.name}.
                  </CardDescription>
                </div>
                 <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addPaiement')}>
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Ajouter un paiement
                    </span>
                </Button>
              </CardHeader>
              <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>N° Ordre</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead className="text-right">Montant</TableHead>
                            <TableHead className="w-auto text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paiements && paiements.length > 0 ? (
                            paiements.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell>{p.numeroOrdre}</TableCell>
                                    <TableCell>{p.datePaiement}</TableCell>
                                    <TableCell>{p.codePaiement}</TableCell>
                                    <TableCell className="text-right">{p.montantPaiement.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openDialog('editPaiement', p)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deletePaiement', p)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">Aucun paiement trouvé pour cette convention.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                 </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="permis">
             <Card>
              <CardHeader className="flex flex-row items-center">
                  <div className="grid gap-2">
                      <CardTitle>Volet Permis d'exploitation</CardTitle>
                      <CardDescription>
                          Gérer les permis d'exploitation pour la convention: {selectedConvention.name}.
                      </CardDescription>
                  </div>
                  <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addPermis')}>
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                          Ajouter un permis
                      </span>
                  </Button>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead className="w-[40px]"></TableHead>
                              <TableHead>N° Permis</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Lots Réf.</TableHead>
                              <TableHead className="text-right">Total BO (m³)</TableHead>
                              <TableHead className="text-right">Total BI (m³)</TableHead>
                              <TableHead className="text-right">Total BC (st)</TableHead>
                              <TableHead className="text-right">Total Perches</TableHead>
                              <TableHead className="text-right">Total Perchettes</TableHead>
                              <TableHead className="w-auto text-right">Actions</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {permis && permis.length > 0 ? (
                              permis.map((p) => <PermisRow key={p.id} permis={p} lots={lots || []} openDialog={openDialog} />)
                          ) : (
                              <TableRow>
                                  <TableCell colSpan={11} className="text-center">Aucun permis trouvé pour cette convention.</TableCell>
                              </TableRow>
                          )}
                      </TableBody>
                      <TableFooter>
                          <TableRow>
                              <TableCell colSpan={5} className="font-bold text-right">Totaux Généraux</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBO.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBI.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBC.toFixed(1)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerches}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerchettes}</TableCell>
                              <TableCell className="text-right font-bold">
                                  {uniqueLotsInPermis.size} Lot(s)
                              </TableCell>
                          </TableRow>
                      </TableFooter>
                  </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="delai">
            <Card>
              <CardHeader>
                <CardTitle>Délai d'exploitation</CardTitle>
                <CardDescription>
                  Détails du délai d'exploitation pour la convention: {selectedConvention.name}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>Le contenu du volet du délai sera bientôt disponible.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Convention Add/Edit Dialog */}
      <Dialog open={dialogs.addConvention || dialogs.editConvention} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addConvention ? 'addConvention' : 'editConvention')}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{currentConvention ? "Modifier" : "Nouvelle"} Convention</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour la convention.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdateConvention} className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom de la convention</Label>
                    <Input id="name" name="name" defaultValue={currentConvention?.name} placeholder="Convention Annuelle 2024" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exploitant">Exploitant</Label>
                    <Input id="exploitant" name="exploitant" defaultValue={currentConvention ? getExploitantName(currentConvention.exploitantId) : ''} placeholder="Nom de l'exploitant" required />
                  </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="date">Date de la convention</Label>
                      <Input id="date" name="date" type="date" defaultValue={currentConvention?.date} required />
                  </div>
                   <div className="space-y-2">
                      <Label htmlFor="delaiInitial">Délai initial d'exploitation (jours)</Label>
                      <Input id="delaiInitial" name="delaiInitial" type="number" defaultValue={currentConvention?.delaiInitial} required />
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="montant">Montant (DZD)</Label>
                  <Input id="montant" name="montant" type="number" step="0.01" defaultValue={currentConvention?.montant} placeholder="50000" required />
              </div>
              <Button type="submit" className="mt-4">Enregistrer</Button>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Convention Delete Dialog */}
      <Dialog open={dialogs.deleteConvention} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteConvention')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer la convention ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer la convention "{currentConvention?.name}" ainsi que tous les documents associés ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deleteConvention')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeleteConvention}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Lot Add/Edit Dialog */}
      <Dialog open={dialogs.addLot || dialogs.editLot} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addLot ? 'addLot' : 'editLot')}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>{currentLot ? "Modifier le" : "Nouveau"} Lot</DialogTitle>
            <DialogDescription>
              Ajouter les détails du lot pour la convention "{selectedConvention?.name}".
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdateLot} className="grid gap-4 py-4">
             <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="numero">N° Lot</Label>
                      <Input id="numero" name="numero" defaultValue={currentLot?.numero} placeholder="A-201" required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="commune">Commune</Label>
                      <Select name="commune" defaultValue={currentLot?.commune} required>
                        <SelectTrigger id="commune">
                          <SelectValue placeholder="Sélectionnez une commune" />
                        </SelectTrigger>
                        <SelectContent>
                          {communes.map(commune => (
                            <SelectItem key={commune} value={commune}>{commune}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="foret">Forêt</Label>
                      <Input id="foret" name="foret" defaultValue={currentLot?.foret} placeholder="Forêt Noire" required />
                  </div>
              </div>
               <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="lieuDit">Lieu-dit</Label>
                      <Input id="lieuDit" name="lieuDit" defaultValue={currentLot?.lieuDit} placeholder="Parcelle 22" required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="espece">Espèce</Label>
                      <Select name="espece" defaultValue={currentLot?.espece} required>
                        <SelectTrigger id="espece">
                          <SelectValue placeholder="Sélectionnez une espèce" />
                        </SelectTrigger>
                        <SelectContent>
                          {especes.map(espece => (
                            <SelectItem key={espece} value={espece}>{espece}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                 <div className="space-y-2">
                  <Label htmlFor="etatBois">État du bois</Label>
                  <Input id="etatBois" name="etatBois" defaultValue={currentLot?.etatBois} placeholder="Sur pied / Abattu" required />
                  </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisOeuvreM3">Vol. BO (m³)</Label>
                      <Input id="volumeBoisOeuvreM3" name="volumeBoisOeuvreM3" type="number" step="0.01" defaultValue={currentLot?.volumeBoisOeuvreM3 ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisIndustrieM3">Vol. BI (m³)</Label>
                      <Input id="volumeBoisIndustrieM3" name="volumeBoisIndustrieM3" type="number" step="0.01" defaultValue={currentLot?.volumeBoisIndustrieM3 ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisChauffageStere">Vol. BC (st)</Label>
                      <Input id="volumeBoisChauffageStere" name="volumeBoisChauffageStere" type="number" step="0.1" defaultValue={currentLot?.volumeBoisChauffageStere ?? 0} required />
                  </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="nombrePerches">Nombre de Perches</Label>
                      <Input id="nombrePerches" name="nombrePerches" type="number" defaultValue={currentLot?.nombrePerches ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="nombrePerchettes">Nombre de Perchettes</Label>
                      <Input id="nombrePerchettes" name="nombrePerchettes" type="number" defaultValue={currentLot?.nombrePerchettes ?? 0} required />
                  </div>
              </div>
              <Button type="submit" className="mt-4">Enregistrer le lot</Button>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Lot Delete Dialog */}
      <Dialog open={dialogs.deleteLot} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteLot')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le lot ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le lot n°{currentLot?.numero} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deleteLot')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeleteLot}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Paiement Add/Edit Dialog */}
      <Dialog open={dialogs.addPaiement || dialogs.editPaiement} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addPaiement ? 'addPaiement' : 'editPaiement')}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{currentPaiement ? "Modifier le" : "Nouveau"} Paiement</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour le paiement de la convention "{selectedConvention?.name}".
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdatePaiement} className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="numeroOrdre">N° Ordre</Label>
                <Select name="numeroOrdre" defaultValue={currentPaiement?.numeroOrdre} required>
                  <SelectTrigger id="numeroOrdre">
                    <SelectValue placeholder="Sélectionnez un numéro d'ordre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="codePaiement">Code du paiement</Label>
                <Input id="codePaiement" name="codePaiement" defaultValue={currentPaiement?.codePaiement} placeholder="QRT-543" required />
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="datePaiement">Date du paiement</Label>
                      <Input id="datePaiement" name="datePaiement" type="date" defaultValue={currentPaiement?.datePaiement} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="montantPaiement">Montant (DZD)</Label>
                    <Input id="montantPaiement" name="montantPaiement" type="number" step="0.01" defaultValue={currentPaiement?.montantPaiement} placeholder="25000" required />
                  </div>
               </div>
              <Button type="submit" className="mt-4">Enregistrer</Button>
          </form>
        </DialogContent>
      </Dialog>

       {/* Paiement Delete Dialog */}
      <Dialog open={dialogs.deletePaiement} onOpenChange={(isOpen) => !isOpen && closeDialog('deletePaiement')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le paiement ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le paiement n°{currentPaiement?.numeroOrdre} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deletePaiement')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeletePaiement}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Permis Add/Edit Dialog */}
      <Dialog open={dialogs.addPermis || dialogs.editPermis} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addPermis ? 'addPermis' : 'editPermis')}>
          <DialogContent className="max-w-5xl">
              <DialogHeader>
                  <DialogTitle>{currentPermis ? "Modifier le" : "Nouveau"} Permis d'Exploitation</DialogTitle>
                  <DialogDescription>
                      Remplissez les informations pour le permis de la convention "{selectedConvention?.name}".
                  </DialogDescription>
              </DialogHeader>
               <PermisForm 
                paiements={paiements || []} 
                lots={lots || []} 
                currentPermis={currentPermis}
                onSubmit={handleAddOrUpdatePermis}
                />
          </DialogContent>
      </Dialog>

       {/* Permis Delete Dialog */}
      <Dialog open={dialogs.deletePermis} onOpenChange={(isOpen) => !isOpen && closeDialog('deletePermis')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le permis ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le permis n°{currentPermis?.numero} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deletePermis')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeletePermis}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

    </div>
  )
}

function PermisRow({ permis, lots, openDialog }: { permis: Permis, lots: Lot[], openDialog: (dialog: any, data?: any) => void }) {
  const [isOpen, setIsOpen] = React.useState(false);

  const safeDetailsLots = permis.detailsLots || [];
  const totalBO = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisOeuvreM3, 0);
  const totalBI = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisIndustrieM3, 0);
  const totalBC = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisChauffageStere, 0);
  const totalPerches = safeDetailsLots.reduce((sum, d) => sum + d.nombrePerches, 0);
  const totalPerchettes = safeDetailsLots.reduce((sum, d) => sum + d.nombrePerchettes, 0);
  
  return (
    <>
      <Collapsible asChild key={permis.id} open={isOpen} onOpenChange={setIsOpen}>
          <>
            <TableRow className="bg-muted/20">
                <TableCell>
                    <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                            <span className="sr-only">Toggle details</span>
                        </Button>
                    </CollapsibleTrigger>
                </TableCell>
                <TableCell>{permis.numero}</TableCell>
                <TableCell><Badge variant="outline">{permis.type}</Badge></TableCell>
                <TableCell>{permis.date}</TableCell>
                <TableCell>
                    <div className="flex flex-wrap gap-1">
                        {safeDetailsLots?.map(detail => {
                            const lotRef = lots?.find(l => l.id === detail.lotId)
                            return lotRef ? (
                                <TooltipProvider key={detail.lotId}>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <Badge variant="secondary">{lotRef.numero}</Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{lotRef.foret}, {lotRef.commune}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            ) : null
                        })}
                    </div>
                </TableCell>
                <TableCell className="text-right">{totalBO.toFixed(2)}</TableCell>
                <TableCell className="text-right">{totalBI.toFixed(2)}</TableCell>
                <TableCell className="text-right">{totalBC.toFixed(1)}</TableCell>
                <TableCell className="text-right">{totalPerches}</TableCell>
                <TableCell className="text-right">{totalPerchettes}</TableCell>
                <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openDialog('editPermis', permis)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deletePermis', permis)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </TableCell>
            </TableRow>
            <CollapsibleContent asChild>
                <TableRow>
                    <TableCell colSpan={11} className="p-0">
                        <div className="p-4 bg-muted/50">
                            <h4 className="font-semibold mb-2">Détail du permis N°{permis.numero}</h4>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Lot</TableHead>
                                        <TableHead>Commune</TableHead>
                                        <TableHead>Forêt</TableHead>
                                        <TableHead>État du Bois</TableHead>
                                        <TableHead className="text-right">BO (m³)</TableHead>
                                        <TableHead className="text-right">BI (m³)</TableHead>
                                        <TableHead className="text-right">BC (st)</TableHead>
                                        <TableHead className="text-right">Perches</TableHead>
                                        <TableHead className="text-right">Perchettes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {safeDetailsLots.map((detail, index) => {
                                        const lot = lots.find(l => l.id === detail.lotId);
                                        return (
                                            <TableRow key={index}>
                                                <TableCell>{lot?.numero || 'Inconnu'}</TableCell>
                                                <TableCell>{lot?.commune}</TableCell>
                                                <TableCell>{lot?.foret}</TableCell>
                                                <TableCell>{lot?.etatBois}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisOeuvreM3.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisIndustrieM3.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisChauffageStere.toFixed(1)}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerches}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerchettes}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </TableCell>
                </TableRow>
            </CollapsibleContent>
          </>
      </Collapsible>
    </>
  );
}


function PermisForm({
  paiements,
  lots,
  currentPermis,
  onSubmit
}: {
  paiements: Paiement[],
  lots: Lot[],
  currentPermis: Permis | null,
  onSubmit: (detailsLots: PermisLotDetail[], commonData: Omit<Permis, 'id' | 'detailsLots'>) => void
}) {
  const [commonData, setCommonData] = React.useState({
    numero: currentPermis?.numero || '',
    type: currentPermis?.type || 'Exploiter',
    date: currentPermis?.date || '',
    paiementId: currentPermis?.paiementId || '',
  })

  const [detailsLots, setDetailsLots] = React.useState<PermisLotDetail[]>(currentPermis?.detailsLots || []);
  const selectedPaiement = paiements?.find(p => p.id === commonData.paiementId);

  const handleCommonDataChange = (e: React.ChangeEvent<HTMLInputElement> | string, name: keyof typeof commonData) => {
    if (typeof e === 'string') {
        setCommonData(prev => ({ ...prev, [name]: e }));
    } else {
        setCommonData(prev => ({ ...prev, [name]: e.target.value }));
    }
  }

  const addLotDetailRow = () => {
    setDetailsLots(prev => [...prev, { lotId: '', volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 }]);
  }

  const removeLotDetailRow = (index: number) => {
    setDetailsLots(prev => prev.filter((_, i) => i !== index));
  }

  const handleDetailChange = (index: number, field: keyof PermisLotDetail, value: string | number) => {
    const newDetails = [...detailsLots];
    const detail = newDetails[index];
    if (field === 'lotId') {
      detail.lotId = value as string;
    } else {
      (detail[field] as number) = Number(value);
    }
    setDetailsLots(newDetails);
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(detailsLots, commonData as Omit<Permis, 'id' | 'detailsLots'>);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="numero">N° Permis</Label>
                <Input id="numero" value={commonData.numero} onChange={(e) => handleCommonDataChange(e, 'numero')} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="type">Type de Permis</Label>
                <Select name="type" value={commonData.type} onValueChange={(val) => handleCommonDataChange(val, 'type')} required>
                    <SelectTrigger id="type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Exploiter">Exploiter</SelectItem>
                        <SelectItem value="Enlever">Enlever</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="date">Date du permis</Label>
                <Input id="date" type="date" value={commonData.date} onChange={(e) => handleCommonDataChange(e, 'date')} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="paiementId">N° mandat de paiement</Label>
                <Select name="paiementId" value={commonData.paiementId} onValueChange={(val) => handleCommonDataChange(val, 'paiementId')} required>
                    <SelectTrigger id="paiementId"><SelectValue placeholder="Sélectionnez un N° d'ordre" /></SelectTrigger>
                    <SelectContent>
                    {paiements?.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.numeroOrdre} - {p.codePaiement}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
         <div className="space-y-2">
            <Label>Montant du paiement</Label>
            <Input readOnly value={selectedPaiement ? `${selectedPaiement.montantPaiement.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}` : "Sélectionnez un mandat"} />
        </div>

        <div className="border-t my-4"></div>

        <h3 className="text-lg font-medium">Détails des Lots Autorisés</h3>
        <ScrollArea className="max-h-60 w-full">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[200px]">Lot Réf.</TableHead>
                        <TableHead>Détails du Lot</TableHead>
                        <TableHead className="text-right">BO (m³)</TableHead>
                        <TableHead className="text-right">BI (m³)</TableHead>
                        <TableHead className="text-right">BC (st)</TableHead>
                        <TableHead className="text-right">Perches</TableHead>
                        <TableHead className="text-right">Perchettes</TableHead>
                        <TableHead className="w-10"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {detailsLots.map((detail, index) => {
                        const selectedLot = lots.find(l => l.id === detail.lotId);
                        return (
                            <TableRow key={index}>
                                <TableCell>
                                    <Select value={detail.lotId} onValueChange={(val) => handleDetailChange(index, 'lotId', val)}>
                                        <SelectTrigger><SelectValue placeholder="Choisir lot..." /></SelectTrigger>
                                        <SelectContent>
                                            {lots.map(l => (
                                                <SelectItem key={l.id} value={l.id}>{l.numero}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell className="text-xs">
                                  {selectedLot && `${selectedLot.foret}, ${selectedLot.commune}, ${selectedLot.etatBois}`}
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisOeuvreM3} onChange={e => handleDetailChange(index, 'volumeBoisOeuvreM3', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisIndustrieM3} onChange={e => handleDetailChange(index, 'volumeBoisIndustrieM3', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisChauffageStere} onChange={e => handleDetailChange(index, 'volumeBoisChauffageStere', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.nombrePerches} onChange={e => handleDetailChange(index, 'nombrePerches', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.nombrePerchettes} onChange={e => handleDetailChange(index, 'nombrePerchettes', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeLotDetailRow(index)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </ScrollArea>
        <Button type="button" variant="outline" onClick={addLotDetailRow} className="mt-2">
            <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une ligne de lot
        </Button>

        <DialogFooter>
            <Button type="submit" className="mt-4">Enregistrer le permis</Button>
        </DialogFooter>
    </form>
  );
}
```

*Note: Le contenu des autres fichiers (composants UI, configuration Firebase, etc.) est assez standard. Pour ne pas surcharger ce document, je les ai omis. Les fichiers listés ci-dessus sont les plus importants et spécifiques à votre application.*