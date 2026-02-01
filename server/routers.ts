import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { ENV } from "./_core/env";
import { createStudio, getAllStudios, createNda, getAllNdas } from "./db";
import { notifyOwner } from "./_core/notification";
import { sendEmail, generateWelcomeEmail } from "./email";
import { authRouter } from "./authRouter";

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  studio: router({
    register: publicProcedure
      .input(
        z.object({
          companyName: z.string().min(1, "Company name is required"),
          contactPerson: z.string().min(1, "Contact person is required"),
          email: z.string().email("Valid email is required"),
          studioSize: z.string().min(1, "Studio size is required"),
          contentFocus: z.string().min(1, "Content focus is required"),
        })
      )
      .mutation(async ({ input }) => {
        await createStudio(input);

        // Alert the site owner about the new registration
        await notifyOwner({
          title: `New Studio Registration – ${input.companyName}`,
          content: `A new studio has registered for the beta program.\n\nCompany: ${input.companyName}\nContact: ${input.contactPerson}\nEmail: ${input.email}\nStudio Size: ${input.studioSize}\nContent Focus: ${input.contentFocus}\n\nRegistered at: ${new Date().toLocaleString()}`,
          recipientEmail: ENV.ownerEmail!,
        });

        return { success: true };
      }),
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin access required",
        });
      }
      return await getAllStudios();
    }),
  }),
  nda: router({
    sign: publicProcedure
      .input(
        z.object({
          companyName: z.string().min(1, "Company name is required"),
          signerName: z.string().min(1, "Signer name is required"),
          signerTitle: z.string().min(1, "Signer title is required"),
          email: z.string().email("Valid email is required"),
          signatureData: z.string().min(1, "Signature is required"),
          ipAddress: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createNda(input);

        // Alert the site owner about the new NDA
        await notifyOwner({
          title: `New NDA Signed – ${input.companyName}`,
          content: `A new NDA has been signed.\n\nCompany: ${input.companyName}\nSigner: ${input.signerName} (${input.signerTitle})\nEmail: ${input.email}\nSigned at: ${new Date().toLocaleString()}`,
          recipientEmail: ENV.ownerEmail!,
        });

        // Send automated welcome email to the registrant
        const { subject, html } = generateWelcomeEmail({
          companyName: input.companyName,
          contactPerson: input.signerName,
        });

        await sendEmail({
          to: input.email,
          subject,
          html,
        });

        return { success: true };
      }),
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin access required",
        });
      }
      return await getAllNdas();
    }),
  }),
});

export type AppRouter = typeof appRouter;
