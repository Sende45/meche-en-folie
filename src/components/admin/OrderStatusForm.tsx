
"use client";

import { useId, useState } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  RefreshCw,
  Truck,
  UserRound,
  Phone,
  ArrowRight,
  TriangleAlert,
} from "lucide-react";

import { changeStatus } from "@/app/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";

type StatusOption = {
  value: string;
  label: string;
};

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: string;
  currentLabel: string;
  courierName: string;
  courierPhone: string;
  nextStatuses: StatusOption[];
};

export function OrderStatusForm({
  orderId,
  currentStatus,
  currentLabel,
  courierName,
  courierPhone,
  nextStatuses,
}: OrderStatusFormProps) {
  const [status, setStatus] = useState("");

  const reduceMotion = useReducedMotion();

  const statusId = useId();
  const nameId = useId();
  const phoneId = useId();

  const showCourier =
    currentStatus === "PREPARING" &&
    status === "SHIPPING";

  const isCancellation =
    status === "CANCELLED";

  const selectedStatus = nextStatuses.find(
    (item) => item.value === status
  );

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-[#f6f8f6] p-5 md:p-6">

      {/* TITRE */}
      <div className="flex items-start gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3ece7]">

          <RefreshCw
            size={23}
            className="text-brand"
          />

        </div>

        <div className="flex flex-col gap-1">

          <h3 className="m-0! text-lg!">
            Mettre à jour la commande
          </h3>

          <p className="muted">
            Sélectionnez la prochaine étape autorisée.
          </p>

        </div>

      </div>

      <form
        action={changeStatus}
        className="form"
        onSubmit={(event) => {
          if (!selectedStatus) {
            event.preventDefault();
            return;
          }

          if (
            isCancellation &&
            !window.confirm(
              "Confirmez-vous l’annulation de cette commande ?"
            )
          ) {
            event.preventDefault();
          }
        }}
      >

        <input
          type="hidden"
          name="orderId"
          value={orderId}
        />

        {/* STATUT ACTUEL */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#d5dfd9] bg-white p-4">

          <span className="muted">
            Statut actuel
          </span>

          <span className="rounded-full bg-[#e3ece7] px-3 py-1.5 text-xs font-bold text-brand">
            {currentLabel}
          </span>

          {selectedStatus && (
            <>
              <ArrowRight
                size={18}
                className="text-[#84958b]"
              />

              <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white">
                {selectedStatus.label}
              </span>
            </>
          )}

        </div>

        {/* NOUVEAU STATUT */}
        <label htmlFor={statusId}>

          Nouveau statut

          <select
            id={statusId}
            name="status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            required
          >

            <option value="" disabled>
              Choisir un statut
            </option>

            {nextStatuses.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}

          </select>

        </label>

        {/* AFFECTATION DU LIVREUR */}
        <AnimatePresence initial={false}>

          {showCourier && (
            <motion.div
              key="courier"
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, height: 0 }
              }
              animate={{
                opacity: 1,
                height: "auto",
              }}
              exit={{
                opacity: 0,
                height: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
              }}
              className="overflow-hidden"
            >

              <div className="flex flex-col gap-5 rounded-2xl border border-[#d5dfd9] bg-white p-5">

                <div className="flex items-center gap-3">

                  <Truck
                    size={25}
                    className="text-brand"
                  />

                  <h4 className="font-semibold text-brand">
                    Affecter un livreur
                  </h4>

                </div>

                <p className="muted">
                  Ces informations seront visibles
                  sur la page de suivi de la cliente.
                </p>

                <label htmlFor={nameId}>

                  Nom du livreur

                  <div className="relative">

                    <UserRound
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                    />

                    <input
                      id={nameId}
                      name="courierName"
                      defaultValue={courierName}
                      placeholder="Nom et prénom"
                      className="pl-12!"
                      maxLength={100}
                      disabled={!showCourier}
                      required={showCourier}
                    />

                  </div>

                </label>

                <label htmlFor={phoneId}>

                  Téléphone du livreur

                  <div className="relative">

                    <Phone
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
                    />

                    <input
                      id={phoneId}
                      name="courierPhone"
                      type="tel"
                      inputMode="tel"
                      defaultValue={courierPhone}
                      placeholder="07 00 00 00 00"
                      className="pl-12!"
                      maxLength={25}
                      disabled={!showCourier}
                      required={showCourier}
                    />

                  </div>

                </label>

              </div>

            </motion.div>
          )}

        </AnimatePresence>

        {/* AVERTISSEMENT ANNULATION */}
        {isCancellation && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >

            <TriangleAlert
              size={23}
              className="shrink-0 text-red-700"
            />

            <div className="flex flex-col gap-2">

              <strong className="text-sm text-red-800">
                Annulation de la commande
              </strong>

              <p className="text-xs leading-relaxed text-red-700">
                Vérifiez le paiement et les conséquences
                sur le stock avant de confirmer
                cette annulation.
              </p>

            </div>

          </div>
        )}

        <SubmitButton>
          Mettre à jour la commande
        </SubmitButton>

      </form>

    </section>
  );
}
