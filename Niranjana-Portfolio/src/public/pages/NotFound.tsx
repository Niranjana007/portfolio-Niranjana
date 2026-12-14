import { ArrowLeft } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Blob, Sparkle } from '@/components/decor/Decor';

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-24">
      <Blob className="left-1/4 top-1/4 -z-10 size-96 bg-lavender" />
      <Blob className="right-1/4 bottom-10 -z-10 size-80 bg-pink" duration={26} />
      <div className="container-lux relative text-center">
        <Sparkle className="left-1/2 top-0 size-6 -translate-x-20 text-accent" />
        <p className="eyebrow">404</p>
        <h1 className="display-lg mt-4">
          This page has <em className="italic-accent">wandered</em> off.
        </h1>
        <p className="lede mx-auto mt-5 max-w-md">The page you’re looking for doesn’t exist or may have moved.</p>
        <ButtonLink href="/" className="mt-9" icon={<ArrowLeft className="size-4" />}>
          Back home
        </ButtonLink>
      </div>
    </section>
  );
}
