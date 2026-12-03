'use client';

import { carpets, composeVisitMessage, visitPage, type VisitAnswers } from '@gereh/shared';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';

type VisitForm = VisitAnswers & { message: string };

const blank: VisitAnswers = { name: '', carpet: '', when: '', room: '', note: '' };

/**
 * The demo's visit form. Each change to a field writes the message afresh, and the visitor can
 * also edit the message itself before copying it. Nothing is sent: F12 adds that.
 */
export function VisitForm() {
  const { register, handleSubmit, subscribe, setValue, getValues, setFocus } = useForm<VisitForm>({
    defaultValues: { ...blank, message: composeVisitMessage(blank) },
  });
  const [said, setSaid] = useState<string>(visitPage.noEmail);

  // A change to any field but the message itself writes the message again.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values, name }) => {
          if (name === 'message') return;
          setValue('message', composeVisitMessage(values));
        },
      }),
    [subscribe, setValue],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getValues('message'));
      setSaid(visitPage.copied);
    } catch {
      setSaid(visitPage.copyFailed);
      // Selected for copying by hand.
      setFocus('message', { shouldSelect: true });
    }
  };

  const { fields, placeholders } = visitPage;

  return (
    <form
      onSubmit={handleSubmit(copy)}
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-[clamp(2rem,6vw,5rem)] max-md:grid-cols-[minmax(0,1fr)]"
    >
      <div className="grid gap-[1.3rem]">
        <h2>{visitPage.formHeading}</h2>
        <Label>
          {fields.name}
          <Input autoComplete="name" {...register('name')} />
        </Label>
        <Label>
          {fields.carpet}
          <NativeSelect {...register('carpet')}>
            <NativeSelectOption value="">{visitPage.notSure}</NativeSelectOption>
            {carpets.map((carpet) => (
              <NativeSelectOption key={carpet.id} value={carpet.id}>
                {visitPage.carpetOption(carpet.name, carpet.town)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Label>
        <Label>
          {fields.when}
          <Input placeholder={placeholders.when} {...register('when')} />
        </Label>
        <Label>
          {fields.room}
          <Input placeholder={placeholders.room} {...register('room')} />
        </Label>
        <Label>
          {fields.note}
          <Input {...register('note')} />
        </Label>
      </div>
      <div className="grid gap-[1.3rem]">
        <Label>
          {fields.message}
          <Textarea {...register('message')} />
        </Label>
        <Button type="submit" className="justify-self-start">
          {visitPage.copy}
        </Button>
        <p className="text-soft" role="status">
          {said}
        </p>
      </div>
    </form>
  );
}
