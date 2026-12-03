import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Slider } from '@/components/ui/slider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DyeBand } from '@/components/site/dye-band';
import { DyeProvider } from '@/components/site/dye-provider';
import { Swatches } from '@/components/site/swatches';

export const metadata = { title: 'Gereh UI (dev)' };

/** Scratch page: every restyled component, and the swatches recoloring a dye band. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <DyeProvider>
      <main className="wrap grid gap-12 py-12">
        <h1 className="text-s3">UI check</h1>

        <section className="grid gap-4">
          <h2 className="text-s2">Swatches and dye band</h2>
          <Swatches />
        </section>
      </main>

      <DyeBand
        heading="A carpet is best judged underfoot."
        text="Viewings are by appointment."
        link={{ href: '/visit', label: 'Arrange a visit' }}
      />
      <DyeBand
        heading="Test first, on the back."
        text="Press a damp white cloth on a hidden corner. If any color comes off, stop and take the carpet to a washer."
      />

      <div className="wrap grid max-w-[40rem] gap-[1.3rem] py-12">
        <h2 className="text-s2">Form fields</h2>
        <Label>
          Your name
          <Input autoComplete="name" />
        </Label>
        <Label>
          Carpet
          <NativeSelect defaultValue="">
            <NativeSelectOption value="">Not sure yet</NativeSelectOption>
            <NativeSelectOption value="toranj">Toranj</NativeSelectOption>
            <NativeSelectOption value="mahi">Mahi</NativeSelectOption>
            <NativeSelectOption value="heriz">Setareh</NativeSelectOption>
            <NativeSelectOption value="boteh">Boteh</NativeSelectOption>
          </NativeSelect>
        </Label>
        <Label>
          Anything else
          <Textarea />
        </Label>
        <Button className="justify-self-start">Copy message</Button>

        <h2 className="mt-8 text-s2">Slider</h2>
        <Slider aria-label="Row" min={0} max={646} defaultValue={271} />

        <h2 className="mt-8 text-s2">Table</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Spill</TableHead>
              <TableHead scope="col">What to do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableHead scope="row">Mud</TableHead>
              <TableCell>Let it dry completely, then brush it off and vacuum.</TableCell>
            </TableRow>
            <TableRow>
              <TableHead scope="row">Wax</TableHead>
              <TableCell>
                Let it harden, lift off what you can, and leave the rest to a carpet washer.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </DyeProvider>
  );
}
