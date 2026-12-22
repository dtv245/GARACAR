import Image from "next/image";
import { LIFT_HOTSPOTS, LIFT_STEPS } from "@/features/landing/constants";
import { LiftCanvas } from "./LiftCanvas";
import "@/features/landing/lift.css";

type LiftSectionProps = {
  containerClassName: string;
  headingClassName: string;
  intro: React.ReactNode;
  action: React.ReactNode;
};

/** Đầu trang: cuộn để nâng xe. Ảnh chụp hiện ngay, cảnh 3D phủ lên khi tải xong. */
export function LiftSection({ containerClassName, headingClassName, intro, action }: LiftSectionProps) {
  return (
    <section data-lift="loading" className="lift relative">
      <div className="lift-stage">
        <div className="absolute inset-x-0 top-0 h-[58%] lg:h-full">
          <Image
            src="/landing/hero-xuong.jpg"
            alt="Ô tô trên cầu nâng trong xưởng sửa chữa"
            fill
            preload
            sizes="(min-width: 1024px) 100vw, 178vw"
            className="object-cover object-[78%_50%] lg:object-[70%_50%]"
          />
        </div>
        <LiftCanvas />
        <div aria-hidden>
          {LIFT_HOTSPOTS.map((hotspot) => (
            <div key={hotspot.label} data-hotspot={hotspot.label} className="lift-tag">
              <span>{hotspot.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={`lift-steps ${containerClassName}`}>
        <div className="lift-step">{intro}</div>
        {LIFT_STEPS.map((step, index) => (
          <div key={step.title} className="lift-step">
            <h2 className={`max-w-md ${headingClassName}`}>{step.title}</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-[#c3c8ca]">{step.description}</p>
            {index === LIFT_STEPS.length - 1 ? <div className="mt-8">{action}</div> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
