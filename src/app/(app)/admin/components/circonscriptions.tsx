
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
import { LoaderCircle, PlusCircle, Trash2, Pencil } from "lucide-react";
import type { Circonscription, Commune } from "@/lib/types";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, writeBatch, updateDoc } from "firebase/firestore";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";


const communeSchema = z.object({
  name: z.string().min(1, "Le nom français ne peut pas être vide"),
  nameAr: z.string().min(1, "Le nom arabe ne peut pas être vide"),
});

const circonscriptionSchema = z.object({
  name: z.string().min(3, "Le nom est requis"),
  communes: z.array(communeSchema).min(1, "Au moins une commune est requise."),
});

const defaultCirconscriptions: {name: string, communes: Commune[]}[] = [
    {
        name: "Sidi Ali Benyoub",
        communes: [
            { name: "Sidi Ali Benyoub", nameAr: "سيدي علي بن يوب" },
            { name: "Tabia", nameAr: "طابية" },
            { name: "Boukhanifis", nameAr: "بوخنيفيس" },
            { name: "Sidi Ali Boussidi", nameAr: "سيدي علي بوسيدي" },
            { name: "Sidi Daho des Zairs", nameAr: "سيدي دحو الزاير" },
            { name: "Lamtar", nameAr: "لمطار" },
            { name: "Ain Kada", nameAr: "عين قادة" },
            { name: "Ben Badis", nameAr: "بن باديس" },
            { name: "Chetouane Belaila", nameAr: "شطوان بلايلة" },
            { name: "Bedrabine El Mokrani", nameAr: "بضرابين المقراني" },
            { name: "Hassi Zehana", nameAr: "حاسي زهانة" }
        ]
    },
    {
        name: "Ras El Ma",
        communes: [
            { name: "Redjem Demouche", nameAr: "رجم دموش" },
            { name: "Ras El Ma", nameAr: "رأس الماء" },
            { name: "Oued Sebaa", nameAr: "وادي السبع" },
            { name: "Sidi Chaib", nameAr: "سيدي شعيب" },
            { name: "Marhoum", nameAr: "مرحوم" }
        ]
    },
    { name: "Sidi Bel Abbes", communes: [{ name: "Sidi Bel Abbes", nameAr: "سيدي بلعباس" }] },
    { name: "Sfisef", communes: [{ name: "Sfisef", nameAr: "سفيزف" }] },
    { name: "Telagh", communes: [{ name: "Telagh", nameAr: "تلاغ" }] },
    { name: "Merine", communes: [{ name: "Merine", nameAr: "مرين" }] }
];

export function Circonscriptions() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [itemToDelete, setItemToDelete] = React.useState<Circonscription | null>(null);
  const [itemToEdit, setItemToEdit] = React.useState<Circonscription | null>(null);

  const circonscriptionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'circonscriptions') : null,
    [firestore]
  );
  const { data: circonscriptions, isLoading, refetch } = useCollection<Circonscription>(circonscriptionsQuery);

  React.useEffect(() => {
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

  async function handleAddOrUpdate(values: z.infer<typeof circonscriptionSchema>) {
    if (!firestore) return;
    
    if (itemToEdit) { // Update
        await updateDoc(doc(firestore, 'circonscriptions', itemToEdit.id), values);
        toast({ title: "Circonscription mise à jour" });
    } else { // Add
        await addDoc(collection(firestore, 'circonscriptions'), values);
        toast({ title: "Circonscription ajoutée" });
    }
    setItemToEdit(null);
    refetch();
  }

  return (
    <>
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div>
            <CardTitle>Gestion des Circonscriptions</CardTitle>
            <CardDescription>
            Ajouter, voir, modifier ou supprimer des circonscriptions forestières.
            </CardDescription>
        </div>
        <Button size="sm" className="ml-auto gap-1" onClick={() => setItemToEdit({ id: '', name: '', communes: [] })}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Ajouter
            </span>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nom de la Circonscription</TableHead>
                        <TableHead>Communes (fr / ar)</TableHead>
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
                                    <div className="flex flex-wrap gap-1 max-w-lg">
                                        {c.communes.map((co, index) => <Badge key={index} variant="secondary">{co.name} / {co.nameAr}</Badge>)}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                     <Button variant="ghost" size="icon" onClick={() => setItemToEdit(c)}>
                                        <Pencil className="h-4 w-4"/>
                                     </Button>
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

    {itemToEdit && (
        <CirconscriptionForm 
            isOpen={!!itemToEdit}
            onClose={() => setItemToEdit(null)}
            onSubmit={handleAddOrUpdate}
            circonscription={itemToEdit.id ? itemToEdit : null}
        />
    )}
    </>
  );
}

function CirconscriptionForm({ isOpen, onClose, onSubmit, circonscription }: {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (values: z.infer<typeof circonscriptionSchema>) => Promise<void>;
    circonscription: Circonscription | null;
}) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const getInitialValues = () => {
        if (circonscription) {
            return {
                name: circonscription.name || "",
                communes: circonscription.communes && circonscription.communes.length > 0 ? circonscription.communes : [{ name: "", nameAr: "" }],
            };
        }
        return {
            name: "",
            communes: [{ name: "", nameAr: "" }],
        };
    };

    const form = useForm<z.infer<typeof circonscriptionSchema>>({
        resolver: zodResolver(circonscriptionSchema),
        defaultValues: getInitialValues(),
    });

    React.useEffect(() => {
        if (isOpen) {
          form.reset(getInitialValues());
        }
    }, [circonscription, form, isOpen]);

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "communes",
    });

    const handleFormSubmit = async (values: z.infer<typeof circonscriptionSchema>) => {
        setIsSubmitting(true);
        try {
            await onSubmit(values);
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[700px]">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{circonscription ? "Modifier" : "Ajouter"} une Circonscription</DialogTitle>
                            <DialogDescription>
                                Remplissez les détails ci-dessous.
                            </DialogDescription>
                        </DialogHeader>
                        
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
                                <div key={field.id} className="flex items-start gap-2 mt-2">
                                     <FormField
                                        control={form.control}
                                        name={`communes.${index}.name`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                                <FormControl>
                                                    <Input placeholder={`Nom Commune ${index + 1}`} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name={`communes.${index}.nameAr`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1" dir="rtl">
                                                <FormControl>
                                                    <Input placeholder={`اسم البلدية ${index + 1}`} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                        <Trash2 className="h-4 w-4 text-destructive"/>
                                    </Button>
                                </div>
                             ))}
                             <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ name: "", nameAr: "" })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une commune
                             </Button>
                             {form.formState.errors.communes && <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.communes.message}</p>}
                        </div>
                        
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Enregistrer
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

    