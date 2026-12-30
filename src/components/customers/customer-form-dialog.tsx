"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePosStore } from "@/stores/pos-store";
import type { Customer, CustomerKind } from "@/types/sales";

interface CustomerFormDialogProps {
  /** Omit to create a new customer. */
  customer?: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerFormDialog({
  customer,
  open,
  onOpenChange,
}: CustomerFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <CustomerFormBody customer={customer} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CustomerFormBody({
  customer,
  onDone,
}: {
  customer?: Customer;
  onDone: () => void;
}) {
  const addCustomer = usePosStore((s) => s.addCustomer);
  const updateCustomer = usePosStore((s) => s.updateCustomer);
  const customers = usePosStore((s) => s.customers);

  const [kind, setKind] = React.useState<CustomerKind>(customer?.kind ?? "particulier");
  const [name, setName] = React.useState(customer?.name ?? "");
  const [phone, setPhone] = React.useState(customer?.phone ?? "");
  const [email, setEmail] = React.useState(customer?.email ?? "");
  const [city, setCity] = React.useState(customer?.city ?? "");
  const [address, setAddress] = React.useState(customer?.address ?? "");
  const [ice, setIce] = React.useState(customer?.ice ?? "");
  const [notes, setNotes] = React.useState(customer?.notes ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Le nom du client est obligatoire.");
      return;
    }
    if (!phone.trim()) {
      toast.error("Le numéro de téléphone est obligatoire : c'est par là qu'on le rappelle.");
      return;
    }

    const payload = {
      kind,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim() || undefined,
      address: address.trim() || undefined,
      ice: ice.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (customer) {
      const result = updateCustomer(customer.id, payload);
      if (!result.success) {
        toast.error(result.error ?? "Enregistrement impossible.");
        return;
      }
      toast.success(`Fiche de ${payload.name} mise à jour.`);
    } else {
      // Catch the duplicate before creating a second file for one person.
      const clash = customers.find((c) => c.phone.trim() === payload.phone);
      if (clash) {
        toast.error(`${clash.name} utilise déjà le numéro ${payload.phone}.`);
        return;
      }
      addCustomer(payload);
      toast.success(`${payload.name} ajouté au fichier clients.`);
    }

    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{customer ? "Modifier le client" : "Nouveau client"}</DialogTitle>
        <DialogDescription>
          Le nom et le téléphone suffisent. Le reste se remplit quand vous en avez
          besoin, par exemple l&apos;ICE pour facturer une entreprise.
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto py-5 pr-1">
        <div className="space-y-2">
          <Label htmlFor="cust-kind">Type de client</Label>
          <Select value={kind} onValueChange={(v) => setKind(v as CustomerKind)}>
            <SelectTrigger id="cust-kind" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="particulier">Particulier</SelectItem>
              <SelectItem value="entreprise">Entreprise</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-name">
              Nom complet <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="cust-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={kind === "entreprise" ? "Atlas Digital SARL" : "Karim Alami"}
              className="h-11"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-phone">
              Téléphone <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="cust-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 661 234 567"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-email">Email</Label>
            <Input
              id="cust-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@gmail.com"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-city">Ville</Label>
            <Input
              id="cust-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Casablanca"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-ice">
              ICE {kind === "entreprise" ? "" : "(si facture au nom d'une société)"}
            </Label>
            <Input
              id="cust-ice"
              value={ice}
              onChange={(e) => setIce(e.target.value)}
              placeholder="001234567000089"
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-address">Adresse</Label>
            <Input
              id="cust-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="12 rue Ibn Sina, Maârif"
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-notes">Notes</Label>
            <Textarea
              id="cust-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paye toujours en espèces, passe le samedi..."
              rows={3}
            />
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {customer ? "Enregistrer" : "Ajouter le client"}
        </Button>
      </DialogFooter>
    </form>
  );
}
