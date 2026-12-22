import Image from "next/image";
import { Phone } from "lucide-react";
import {
  GARAGE_CONTACT,
  MODEL_CREDIT,
  NAV_LINKS,
  OPENING_HOURS,
  SERVICES,
} from "@/features/landing/constants";
import { LandingAnimations } from "./LandingAnimations";
import { LiftSection } from "./LiftSection";
import "@/features/landing/animations.css";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c4ef3a]";
const PRIMARY_BUTTON = `landing-button inline-flex min-h-13 items-center justify-center rounded-lg bg-[#c4ef3a] px-6 font-semibold text-[#121314] hover:bg-[#d6fa5c] ${FOCUS}`;
const SECONDARY_BUTTON = `landing-button landing-button-outline inline-flex min-h-13 items-center justify-center rounded-lg border border-[#a5abad] px-6 font-semibold text-[#ececea] hover:border-white hover:bg-white/10 ${FOCUS}`;
const HEADING =
  "font-(family-name:--font-display) text-4xl leading-[1.25] text-balance sm:text-5xl sm:leading-[1.25]";
const CONTAINER = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export function LandingPage() {
  return (
    <div className="landing min-h-dvh bg-[#121314] text-[#ececea]">
      <LandingAnimations />
      <header data-nav className="landing-nav">
        <div className={CONTAINER}>
          <div className="landing-nav-bar flex min-h-20 items-center justify-between gap-6 border-b border-white/20">
            <a
              href="#dau-trang"
              className={`text-2xl font-extrabold tracking-tight whitespace-nowrap italic sm:text-3xl ${FOCUS}`}
            >
              Cường Đạt
            </a>
            <nav aria-label="Điều hướng chính" className="hidden gap-9 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  data-nav-link
                  className={`landing-nav-link hover:text-[#c4ef3a] ${FOCUS}`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <a
              href={GARAGE_CONTACT.phoneHref}
              className={`font-semibold whitespace-nowrap text-[#c4ef3a] md:hidden ${FOCUS}`}
            >
              {GARAGE_CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </header>

      <main id="dau-trang" className="scroll-mt-20">
        <section className="relative overflow-hidden lg:min-h-[min(calc(100dvh-5rem),56rem)]">
          <div className="relative h-72 sm:h-96 lg:absolute lg:inset-0 lg:h-auto">
            <Image
              src="/landing/hero-xuong.jpg"
              alt="Ô tô trên cầu nâng trong xưởng sửa chữa"
              fill
              preload
              sizes="(min-width: 1024px) 100vw, 178vw"
              className="object-cover object-[78%_50%] lg:object-[70%_50%]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#121314] to-transparent to-30% lg:bg-linear-to-r lg:from-[#121314]/80 lg:to-55%" />
          </div>
          <div
            className={`${CONTAINER} relative flex flex-col justify-center pt-6 pb-16 lg:min-h-[min(calc(100dvh-5rem),56rem)] lg:py-16`}
          >
            <h1 data-hero className="font-(family-name:--font-display) text-[clamp(2.75rem,5.4vw,5.5rem)] leading-[1.22]">
              <span className="block">Sửa đúng bệnh,</span>
              <span className="block">chạy yên tâm</span>
            </h1>
            <p data-hero data-delay="1" className="mt-5 max-w-md text-lg leading-relaxed text-[#c3c8ca]">
              Bảo dưỡng, sửa máy, điện và đồng sơn ô tô tại Ân Thi, Hưng Yên.
            </p>
            <div data-hero data-delay="2" className="mt-8 flex flex-wrap gap-3">
              <a href={GARAGE_CONTACT.phoneHref} className={PRIMARY_BUTTON}>
                Gọi {GARAGE_CONTACT.phoneDisplay}
              </a>
              <a
                href={GARAGE_CONTACT.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={SECONDARY_BUTTON}
              >
                Chỉ đường đến xưởng
              </a>
            </div>
          </div>
        </section>

        <LiftSection
          containerClassName={CONTAINER}
          headingClassName={HEADING}
          action={
            <a href={GARAGE_CONTACT.phoneHref} className={PRIMARY_BUTTON}>
              Gọi xưởng
            </a>
          }
        />

        <section id="dich-vu" data-spy="dich-vu" className="scroll-mt-4 bg-[#1b1d1f] py-20 lg:py-28">
          <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
            <div data-reveal>
              <h2 className={HEADING}>Xe cần gì, xưởng làm nấy</h2>
              <p className="mt-4 max-w-sm leading-relaxed text-[#c3c8ca]">
                Chưa rõ xe hỏng ở đâu? Gọi và tả hiện tượng xe đang gặp, hoặc chạy thẳng đến xưởng.
              </p>
              <div className="relative mt-8 aspect-4/3 overflow-hidden rounded-xl">
                <Image
                  src="/landing/kiem-tra-may.jpg"
                  alt="Thợ dùng máy chẩn đoán kiểm tra khoang động cơ ô tô"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-[62%_50%]"
                />
              </div>
            </div>
            <ul className="border-t border-white/20">
              {SERVICES.map((service, index) => (
                <li
                  key={service.name}
                  data-reveal
                  data-delay={index}
                  className="landing-service grid gap-2 border-b border-white/20 py-6 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <h3 className="text-xl font-bold">{service.name}</h3>
                  <p className="leading-relaxed text-[#c3c8ca]">{service.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="ban-do" data-spy="ban-do" className="scroll-mt-4 py-20 lg:py-28">
          <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
            <div data-reveal>
              <h2 className={HEADING}>Đường đến xưởng</h2>
              <address className="mt-4 leading-relaxed text-[#c3c8ca] not-italic">
                {GARAGE_CONTACT.address}
                <br />
                Điện thoại:{" "}
                <a
                  href={GARAGE_CONTACT.phoneHref}
                  className={`font-semibold text-[#c4ef3a] underline-offset-4 hover:underline ${FOCUS}`}
                >
                  {GARAGE_CONTACT.phoneDisplay}
                </a>
              </address>

              <h3 id="gio-mo-cua" data-spy="gio-mo-cua" className="mt-10 scroll-mt-8 text-xl font-bold">
                Giờ mở cửa
              </h3>
              <dl className="mt-3 max-w-sm">
                {OPENING_HOURS.map((item) => (
                  <div
                    key={item.day}
                    className="flex justify-between gap-4 border-b border-white/20 py-3"
                  >
                    <dt className="text-[#c3c8ca]">{item.day}</dt>
                    <dd className="font-semibold tabular-nums">{item.hours}</dd>
                  </div>
                ))}
              </dl>

              <a
                href={GARAGE_CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${PRIMARY_BUTTON} mt-8`}
              >
                Mở trong Google Maps
              </a>
            </div>
            <iframe
              data-reveal
              data-delay="1"
              data-spy="ban-do"
              title="Bản đồ Google đến xưởng sửa chữa ô tô Cường Đạt"
              src={GARAGE_CONTACT.mapsEmbedUrl}
              className="h-96 w-full rounded-xl border-0 bg-[#1b1d1f] lg:h-full lg:min-h-[32rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/20 pt-8 pb-24 text-sm text-[#c3c8ca]">
        <div className={`${CONTAINER} flex flex-wrap justify-between gap-3`}>
          <p>{GARAGE_CONTACT.name}</p>
          <p>{GARAGE_CONTACT.address}</p>
        </div>
        <p className={`${CONTAINER} mt-4 text-xs`}>
          Mô hình xe 3D:{" "}
          <a href={MODEL_CREDIT.sourceUrl} rel="noopener noreferrer" target="_blank" className={`underline ${FOCUS}`}>
            Car Concept
          </a>{" "}
          của Eric Chadwick, Darmstadt Graphics Group,{" "}
          <a href={MODEL_CREDIT.licenseUrl} rel="noopener noreferrer" target="_blank" className={`underline ${FOCUS}`}>
            CC BY 4.0
          </a>
          , đã chỉnh sửa.
        </p>
      </footer>

      <a
        href={GARAGE_CONTACT.phoneHref}
        aria-label={`Gọi nhanh ${GARAGE_CONTACT.phoneDisplay}`}
        className={`landing-fab grid size-14 place-items-center rounded-full bg-[#c4ef3a] text-[#121314] ${FOCUS}`}
      >
        <Phone aria-hidden className="size-6" />
      </a>
    </div>
  );
}
