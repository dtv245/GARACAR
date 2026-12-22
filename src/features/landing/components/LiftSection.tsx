import Image from "next/image";
import { LIFT_STEPS } from "@/features/landing/constants";
import { LiftCanvas } from "./LiftCanvas";
import "@/features/landing/lift.css";

type LiftSectionProps = {
  containerClassName: string;
  headingClassName: string;
  action: React.ReactNode;
};

export function LiftSection({ containerClassName, headingClassName, action }: LiftSectionProps) {
  return (
    <section data-lift="loading" aria-label="Xe lên cầu nâng" className="lift relative">
      <div className="lift-stage">
        <LiftCanvas />
        <Image
          src="/landing/cau-nang-3d.jpg"
          alt=""
          fill
          sizes="100vw"
          className="lift-poster object-cover"
        />
      </div>
      <div className={`lift-steps ${containerClassName}`}>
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
