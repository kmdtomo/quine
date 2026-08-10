"use client";

import { useState } from "react";
import {
  CheckIcon,
  PlusIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";

import type { Id } from "@convex/_generated/dataModel";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { getProductErrorMessage } from "../product-error";
import { AuthorLink } from "./product-ui";

type ProductDetailAuthor = {
  company: string | undefined;
  image: string | undefined;
  name: string | undefined;
  username: string | undefined;
};

type ProductDetailDeveloper = {
  _id: string;
  company: string | undefined;
  image: string | undefined;
  name: string | undefined;
  roles: string[];
  username: string | undefined;
};

export function ProductDetailDevelopersSection({
  author,
  developers,
  productId,
  productName,
}: {
  author: ProductDetailAuthor | null;
  developers: ProductDetailDeveloper[];
  productId: Id<"products">;
  productName: string;
}) {
  const requestToJoin = useMutation(api.productDevelopers.requestToJoin);
  const [modalOpen, setModalOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinMessage, setJoinMessage] = useState<string | null>(null);

  async function handleJoinRequest() {
    if (joining) {
      return;
    }

    setJoining(true);
    setJoinMessage(null);
    try {
      await requestToJoin({
        productId,
        roles: ["Contributor"],
      });
      setJoinMessage("Request sent.");
    } catch (unknownError: unknown) {
      setJoinMessage(
        getProductErrorMessage(unknownError, "Could not send request."),
      );
    } finally {
      setJoining(false);
    }
  }

  return (
    <>
      <section className="rounded-[8px] border border-white/[0.04] bg-[#212121] p-4">
        <h2 className="text-xs font-medium tracking-[0.02em] text-white">
          Creator
        </h2>
        <div className="mt-3">
          {author ? (
            <AuthorLink
              company={author.company}
              image={author.image}
              name={author.name}
              username={author.username}
            />
          ) : (
            <p className="text-xs text-[#777777]">Creator unavailable</p>
          )}
        </div>

        <button
          type="button"
          className="mt-5 flex w-full items-center justify-between rounded-[8px] border border-[#2A2A2A] bg-[#0D0D0D] px-3 py-2.5 text-left transition hover:border-white/20"
          onClick={() => setModalOpen(true)}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <UsersIcon className="size-4 shrink-0 text-[#A0A0A0]" aria-hidden="true" />
            <span>
              <span className="block text-xs font-medium text-white">
                Developers
              </span>
              <span className="block text-[11px] text-[#777777]">
                {developers.length} people
              </span>
            </span>
          </span>
          <span className="flex -space-x-2 pl-3">
            {developers.slice(0, 3).map((developer) => (
              <DeveloperAvatar key={developer._id} developer={developer} />
            ))}
            <span className="grid size-7 place-items-center rounded-full border border-[#0D0D0D] bg-[#2A2A2A] text-[#B8B8B8]">
              <PlusIcon className="size-3.5" aria-hidden="true" />
            </span>
          </span>
        </button>

        <Button
          type="button"
          className="mt-3 h-10 w-full rounded-[8px] bg-white font-bold text-[#111111] hover:bg-[#E8E8E8]"
          disabled={joining}
          onClick={() => void handleJoinRequest()}
        >
          {joining ? "Sending..." : "Join as Developer"}
        </Button>
        {joinMessage ? (
          <p
            className={cn(
              "mt-2 text-xs text-red-300",
              joinMessage.includes("sent") && "text-[#83DDAE]",
            )}
          >
            {joinMessage}
          </p>
        ) : null}
      </section>

      {modalOpen ? (
        <DevelopersModal
          developers={developers}
          productName={productName}
          onClose={() => setModalOpen(false)}
        />
      ) : null}
    </>
  );
}

function DevelopersModal({
  developers,
  onClose,
  productName,
}: {
  developers: ProductDetailDeveloper[];
  onClose: () => void;
  productName: string;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur"
        aria-label="Close developers modal"
        onClick={onClose}
      />
      <section className="relative flex max-h-[calc(100vh-48px)] w-[760px] max-w-[calc(100vw-32px)] flex-col rounded-[18px] border border-[#3A3A3A] bg-[#272727] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.4),0_4px_8px_rgba(0,0,0,0.2)]">
        <button
          type="button"
          className="absolute top-4 right-4 grid size-8 place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
          onClick={onClose}
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
        <header className="pr-10">
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
            Developers
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Meet the Engineers
          </h2>
          <p className="mt-2 text-sm leading-6 text-white/45">
            {developers.length} engineers are shipping {productName}.
          </p>
        </header>

        <div className="mt-6 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {developers.length > 0 ? (
            developers.map((developer) => (
              <div
                key={developer._id}
                className="rounded-xl border border-[#3A3A3A] bg-[#1E1E1E] p-4"
              >
                <AuthorLink
                  company={developer.roles.join(" · ") || developer.company}
                  image={developer.image}
                  name={developer.name}
                  username={developer.username}
                />
              </div>
            ))
          ) : (
            <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-white/10 bg-[#1E1E1E] text-center text-sm text-white/35">
              No active developers yet
            </div>
          )}
        </div>

        <footer className="mt-6 flex justify-end border-t border-[#3A3A3A] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            <CheckIcon className="size-4" aria-hidden="true" />
            Done
          </Button>
        </footer>
      </section>
    </div>
  );
}

function DeveloperAvatar({
  developer,
}: {
  developer: ProductDetailDeveloper;
}) {
  const label = developer.name ?? developer.username ?? "Q";

  return (
    <span className="grid size-7 place-items-center overflow-hidden rounded-full border border-[#0D0D0D] bg-[#333] text-[10px] font-bold text-white">
      {developer.image ? (
        <img src={developer.image} alt="" className="size-full object-cover" />
      ) : (
        label.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
