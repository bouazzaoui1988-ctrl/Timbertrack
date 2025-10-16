
"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import {
  Home,
  LogOut,
  PanelLeft,
  Settings,
  Trees,
  FileText,
  LoaderCircle,
  AreaChart,
  Users,
  Building,
  Broom,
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
    { href: "/realisation", icon: Trees, label: "Journaux d'exploitation" },
    { href: "/nettoyage", icon: Broom, label: "Nettoyage" },
    { href: "/analyses", icon: AreaChart, label: "Analyses" },
]

const adminNavLinks = [
    { href: "/users", icon: Users, label: "Gestion des Utilisateurs" },
    { href: "/admin/circonscriptions", icon: Building, label: "Gestion des Circonscriptions" },
]

const pageTitles: { [key: string]: string } = {
    "/dashboard": "Tableau de bord",
    "/contracts": "Conventions",
    "/realisation": "Réalisation d'Exploitation",
    "/nettoyage": "Suivi des Travaux de Nettoyage",
    "/analyses": "Analyses et Rapports",
    "/admin/circonscriptions": "Gestion des Circonscriptions",
    "/users": "Gestion des Utilisateurs",
}


export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const { user, profile, isUserLoading } = useUser();
  

  React.useEffect(() => {
    if (!isUserLoading && !user) {
        router.push("/login");
    }
  }, [user, isUserLoading, router]);
  

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const getInitials = (email?: string | null) => {
    if (!email) return "U";
    return email.substring(0, 2).toUpperCase();
  }

  const pageTitle = pageTitles[pathname] || "Tableau de bord"

  if (isUserLoading || !user || !profile) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/40">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  const finalNavLinks = profile.role === 'admin' ? [...navLinks, ...adminNavLinks] : navLinks;


  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
        <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
          <Link
            href="/dashboard"
            className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
          >
            <Logo className="h-5 w-5 transition-all group-hover:scale-110" />
            <span className="sr-only">TimberTrack</span>
          </Link>
          <TooltipProvider>
            {finalNavLinks.map(link => (
                 <Tooltip key={`${link.href}-${link.label}`}>
                 <TooltipTrigger asChild>
                   <Link
                     href={link.href}
                     className={cn("flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8", {
                        "bg-accent text-accent-foreground": pathname.startsWith(link.href)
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
                  href="/dashboard"
                  className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                >
                  <Logo className="h-5 w-5 transition-all group-hover:scale-110" />
                  <span className="sr-only">TimberTrack</span>
                </Link>
                {finalNavLinks.map(link => (
                    <Link
                        key={`${link.href}-${link.label}`}
                        href={link.href}
                        className={cn("flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground", {
                            "text-foreground": pathname.startsWith(link.href)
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
                    <AvatarImage src={user?.photoURL ?? undefined} alt={`@${user?.displayName}`} />
                    <AvatarFallback>{getInitials(profile.email)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                 <div>Mon Compte</div>
                 <div className="text-xs font-normal text-muted-foreground">{profile.email}</div>
                 <div className="text-xs font-medium mt-1"><span className="bg-primary/20 text-primary px-2 py-0.5 rounded-full">{profile.role} {profile.circonscriptionName && `(${profile.circonscriptionName})`}</span></div>
              </DropdownMenuLabel>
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
