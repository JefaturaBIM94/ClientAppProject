import React from "react";

type ModuleCardProps = {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  onClick?: () => void;
};

export function ModuleCard({ title, subtitle, icon, onClick }: ModuleCardProps) {
  return (
    <button
      onClick={onClick}
      className="
        group
        relative
        flex h-[140px] flex-col justify-between
        rounded-2xl
        bg-[#0b2a6f]
        p-5
        text-left
        text-white
        shadow-md
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-xl
        focus:outline-none focus:ring-2 focus:ring-white/40
      "
    >
      <div className="w-fit rounded-xl bg-white/10 p-3">
        <span className="block text-white [&_svg]:text-white [&_svg]:stroke-[2]">
          {icon}
        </span>
      </div>

      <div>
        <div className="text-base font-extrabold tracking-wide">{title}</div>
        <div className="mt-1 text-sm text-white/70">{subtitle}</div>
      </div>

      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition group-hover:opacity-100">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-transparent" />
      </div>
    </button>
  );
}
