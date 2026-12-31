'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  carpets,
  composeVisitMessage,
  dyes,
  visitPage,
  visitRequestIn,
  type CarpetId,
  type DyeId,
  type VisitRequest,
  type VisitRequestInput,
} from '@gereh/shared';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, type FieldError } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { sendVisitRequest } from '@/lib/api';
import { useLang } from '@/lib/lang';

type Status =
  | { kind: 'editing' }
  /** Sending failed: the visitor gets the demo's message to copy instead. */
  | { kind: 'failed'; message: string }
  | { kind: 'sent'; name: string };

/** A labeled field with its error, if any, read out with it. */
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error: FieldError | undefined;
  children: (props: { 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
}) {
  const errorId = useId();
  return (
    <div className="grid gap-[.3rem]">
      <Label>
        {label}
        {children({
          'aria-invalid': Boolean(error),
          'aria-describedby': error ? errorId : undefined,
        })}
      </Label>
      {error && (
        <p id={errorId} className="text-ink">
          {error.message}
        </p>
      )}
    </div>
  );
}

/**
 * Asks for a viewing. The fields are checked with the API's own schema, and a sent request is
 * saved. If sending fails, the demo's message and copy button take over.
 */
export function VisitForm({ carpetId, dyeId }: { carpetId?: CarpetId; dyeId?: DyeId }) {
  const lang = useLang();
  const t = visitPage[lang];
  const { fields, placeholders } = t;
  const blank: VisitRequestInput = {
    name: '',
    email: '',
    carpetId: carpetId ?? '',
    dyeId: dyeId ?? '',
    when: '',
    room: '',
    note: '',
  };
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VisitRequestInput, unknown, VisitRequest>({
    resolver: zodResolver(visitRequestIn[lang]),
    defaultValues: blank,
  });
  const [status, setStatus] = useState<Status>({ kind: 'editing' });
  const [said, setSaid] = useState<string>(t.demoNote);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const thanksRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status.kind === 'sent') thanksRef.current?.focus();
  }, [status.kind]);

  const send = async (request: VisitRequest) => {
    try {
      await sendVisitRequest(request);
      setStatus({ kind: 'sent', name: request.name });
    } catch {
      const { name, carpetId: carpet, when, room, note } = getValues();
      const message = composeVisitMessage(
        {
          name: name ?? '',
          carpet: carpet || '',
          when: when ?? '',
          room: room ?? '',
          note: note ?? '',
        },
        lang,
      );
      setStatus({ kind: 'failed', message });
      setSaid(t.sendFailed);
    }
  };

  const copy = async () => {
    if (status.kind !== 'failed') return;
    try {
      await navigator.clipboard.writeText(status.message);
      setSaid(t.copied);
    } catch {
      setSaid(t.copyFailed);
      // Selected for copying by hand.
      messageRef.current?.focus();
      messageRef.current?.select();
    }
  };

  const startAgain = () => {
    reset(blank);
    setStatus({ kind: 'editing' });
    setSaid(t.demoNote);
  };

  if (status.kind === 'sent') {
    return (
      <div className="grid justify-items-start gap-[1.3rem]">
        <h2>{t.formHeading}</h2>
        <p ref={thanksRef} tabIndex={-1} role="status" className="text-s2 outline-none">
          {t.thanks(status.name)}
        </p>
        <Button onClick={startAgain}>{t.sendAnother}</Button>
      </div>
    );
  }

  const failed = status.kind === 'failed';

  return (
    <form
      noValidate
      onSubmit={handleSubmit(send)}
      className={
        failed
          ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-[clamp(2rem,6vw,5rem)] max-md:grid-cols-[minmax(0,1fr)]'
          : 'grid max-w-[36rem]'
      }
    >
      <div className="grid gap-[1.3rem]">
        <h2>{t.formHeading}</h2>
        <Field label={fields.name} error={errors.name}>
          {(aria) => <Input autoComplete="name" {...aria} {...register('name')} />}
        </Field>
        <Field label={fields.email} error={errors.email}>
          {(aria) => (
            <Input
              type="email"
              autoComplete="email"
              // An address reads left to right, in a Persian page too.
              dir="ltr"
              {...aria}
              {...register('email')}
            />
          )}
        </Field>
        <Field label={fields.carpet} error={errors.carpetId}>
          {(aria) => (
            <NativeSelect defaultValue={blank.carpetId ?? ''} {...aria} {...register('carpetId')}>
              <NativeSelectOption value="">{t.notSure}</NativeSelectOption>
              {carpets[lang].map((carpet) => (
                <NativeSelectOption key={carpet.id} value={carpet.id}>
                  {t.carpetOption(carpet.name, carpet.town)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field label={fields.dye} error={errors.dyeId}>
          {(aria) => (
            <NativeSelect defaultValue={blank.dyeId ?? ''} {...aria} {...register('dyeId')}>
              <NativeSelectOption value="">{t.notSure}</NativeSelectOption>
              {dyes[lang].map((dye) => (
                <NativeSelectOption key={dye.id} value={dye.id}>
                  {dye.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field label={fields.when} error={errors.when}>
          {(aria) => <Input placeholder={placeholders.when} {...aria} {...register('when')} />}
        </Field>
        <Field label={fields.room} error={errors.room}>
          {(aria) => <Input placeholder={placeholders.room} {...aria} {...register('room')} />}
        </Field>
        <Field label={fields.note} error={errors.note}>
          {(aria) => <Input {...aria} {...register('note')} />}
        </Field>
        <Button type="submit" disabled={isSubmitting} className="justify-self-start">
          {t.send}
        </Button>
        <p className="text-soft" role="status">
          {said}
        </p>
      </div>
      {failed && (
        <div className="grid gap-[1.3rem]">
          <Label>
            {fields.message}
            <Textarea
              ref={messageRef}
              value={status.message}
              onChange={(event) => setStatus({ kind: 'failed', message: event.target.value })}
            />
          </Label>
          <Button type="button" onClick={copy} className="justify-self-start">
            {t.copy}
          </Button>
        </div>
      )}
    </form>
  );
}
