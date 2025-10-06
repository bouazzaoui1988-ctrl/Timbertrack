"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { LoaderCircle, PlusCircle, Trash2 } from "lucide-react";
import type { Circonscription } from "@/lib/types";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, writeBatch } from "firebase/firestore";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const circonscriptionSchema = z.object({
  name: z.string().min(3, "Le nom est requis"),
  communes: z.array(z.object({ value: z.string().min(1, "La commune ne peut pas être vide") })),
});

const defaultCirconscriptions: {name: string, communes: string[]}[] = [
    {
        name: "Sidi Ali Benyoub",
        communes: [
            "Sidi Ali Benyoub", "Tabia", "Boukhanifis", "Sidi Ali Boussidi",
            "Sidi Daho des Zairs", "Lamtar", "Ain Kada", "Ben Badis",
            "Chetouane Belaila", "Bedrabine El Mokrani", "Hassi Zehana"
        ]
    },
    {
        name: "Ras El Ma",
        communes: ["Redjem Demouche", "Ras El Ma", "Oued Sebaa", "Sidi Chaib", "Marhoum"]
    },
    { name: "Sidi Bel Abbes", communes: ["Sidi Bel Abbes"] },
    { name: "Sfisef", communes: ["Sfisef"] },
    { name: "Telagh", communes: ["Telagh"] },
    { name: "Merine", communes: ["Merine"] }
];

export function Circonscriptions() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<Circonscription | null>(null);

  const circonscriptionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'circonscriptions') : null,
    [firestore]
  );
  const { data: circonscriptions, isLoading, refetch } = useCollection<Circonscription>(circonscriptionsQuery);

  React.useEffect(() => {
    // Populate default circonscriptions if the collection is empty
    if (firestore && !isLoading && circonscriptions?.length === 0) {
      const batch = writeBatch(firestore);
      defaultCirconscriptions.forEach(circ => {
        const docRef = doc(collection(firestore, 'circonscriptions'));
        batch.set(docRef, circ);
      });
      batch.commit().then(() => {
        toast({
            title: "Circonscriptions initialisées",
            description: "La liste des circonscriptions par défaut a été ajoutée."
        });
        refetch();
      }).catch(console.error);
    }
  }, [firestore, isLoading, circonscriptions, toast, refetch]);

  const form = useForm<z.infer<typeof circonscriptionSchema>>({
    resolver: zodResolver(circonscriptionSchema),
    defaultValues: {
      name: "",
      communes: [{ value: "" }],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "communes",
  });

  async function onSubmit(values: z.infer<typeof circonscriptionSchema>) {
    if (!firestore) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, 'circonscriptions'), {
        name: values.name,
        communes: values.communes.map(c => c.value),
      });
      toast({
        title: "Circonscription ajoutée",
        description: `La circonscription "${values.name}" a été créée.`,
      });
      form.reset({ name: "", communes: [{ value: "" }] });
      refetch();
    } catch (error: any) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!firestore || !itemToDelete) return;
    try {
      await deleteDoc(doc(firestore, 'circonscriptions', itemToDelete.id));
      toast({ title: "Circonscription supprimée" });
      refetch();
    } catch (error: any) {
       toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } finally {
        setItemToDelete(null);
    }
  }


  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Gestion des Circonscriptions</CardTitle>
        <CardDescription>
          Ajouter, voir ou supprimer des circonscriptions forestières.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Nom de la circonscription</FormLabel>
                                <FormControl>
                                    <Input placeholder="Sidi Ali Benyoub" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div>
                             <FormLabel>Communes</FormLabel>
                             {fields.map((field, index) => (
                                <FormField
                                    key={field.id}
                                    control={form.control}
                                    name={`communes.${index}.value`}
                                    render={({ field }) => (
                                        <FormItem className="flex items-center gap-2 mt-2">
                                            <FormControl>
                                                <Input placeholder={`Commune ${index + 1}`} {...field} />
                                            </FormControl>
                                             <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                <Trash2 className="h-4 w-4 text-destructive"/>
                                            </Button>
                                        </FormItem>
                                    )}
                                />
                             ))}
                             <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({value: ""})}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une commune
                             </Button>
                        </div>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                            Créer la circonscription
                        </Button>
                    </form>
                </Form>
            </div>
            <div>
                <h3 className="font-medium mb-2">Circonscriptions existantes</h3>
                <div className="border rounded-md">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nom</TableHead>
                                <TableHead>Communes</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={3} className="text-center"><LoaderCircle className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                            ) : (
                                circonscriptions?.map(c => (
                                    <TableRow key={c.id}>
                                        <TableCell className="font-medium">{c.name}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {c.communes.map(co => <Badge key={co} variant="secondary">{co}</Badge>)}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <Button variant="ghost" size="icon" onClick={() => setItemToDelete(c)}>
                                                <Trash2 className="h-4 w-4 text-destructive"/>
                                             </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>

     <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
                Cette action est irréversible. La circonscription "{itemToDelete?.name}" sera supprimée.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
