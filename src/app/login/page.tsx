"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth, useUser, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LoaderCircle } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({
    message: "Veuillez saisir une adresse e-mail valide.",
  }),
  password: z.string().min(6, {
    message: "Le mot de passe doit comporter au moins 6 caractères.",
  }),
});

const registerSchema = z.object({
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
  const { user, isUserLoading, userError } = useUser();
  const [firebaseError, setFirebaseError] = useState<string | null>(null);


  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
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

   useEffect(() => {
    if (userError) {
      // Map Firebase auth errors to friendlier messages
      let message = "Une erreur s'est produite. Veuillez réessayer.";
      switch (userError.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          message = "L'adresse e-mail ou le mot de passe est incorrect.";
          break;
        case 'auth/email-already-in-use':
          message = "Cette adresse e-mail est déjà utilisée par un autre compte.";
          break;
        case 'auth/invalid-email':
           message = "L'adresse e-mail n'est pas valide.";
           break;
        case 'auth/weak-password':
            message = "Le mot de passe est trop faible.";
            break;
      }
      setFirebaseError(message);
    } else {
        setFirebaseError(null);
    }
  }, [userError]);


  function onLogin(values: z.infer<typeof loginSchema>) {
    setFirebaseError(null);
    initiateEmailSignIn(auth, values.email, values.password)
    toast({
      title: "Connexion en cours...",
      description: "Veuillez patienter.",
    });
  }
  
  function onRegister(values: z.infer<typeof registerSchema>) {
    setFirebaseError(null);
    initiateEmailSignUp(auth, values.email, values.password);
     toast({
      title: "Création du compte...",
      description: "Veuillez patienter pendant que nous créons votre compte.",
    });
  }

  if (isUserLoading || user) {
    // Show a loading indicator or nothing while checking auth state or redirecting
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/40">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }


  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="flex items-center space-x-2">
          <Logo className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tighter text-foreground">
            TimberTrack
          </h1>
        </div>
        <Tabs defaultValue="login" className="w-full max-w-sm">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Se connecter</TabsTrigger>
            <TabsTrigger value="register">S'inscrire</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <Card>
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
                            <Input placeholder="nom@example.com" {...field} />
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
                            <Input type="password" placeholder="••••••••" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter className="flex flex-col">
                    <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                      Se connecter
                    </Button>
                  </CardFooter>
                </form>
              </Form>
            </Card>
           </TabsContent>
           <TabsContent value="register">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Inscription</CardTitle>
                    <CardDescription>
                        Créez un compte pour commencer à utiliser TimberTrack.
                    </CardDescription>
                </CardHeader>
                 <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegister)}>
                        <CardContent className="grid gap-4">
                             {firebaseError && (
                                <Alert variant="destructive">
                                    <AlertTitle>Erreur d'inscription</AlertTitle>
                                    <AlertDescription>{firebaseError}</AlertDescription>
                                </Alert>
                            )}
                             <FormField
                                control={registerForm.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="nom@example.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <FormField
                                control={registerForm.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Mot de passe</FormLabel>
                                    <FormControl>
                                        <Input type="password" placeholder="••••••••" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full">S'inscrire</Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>
           </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
