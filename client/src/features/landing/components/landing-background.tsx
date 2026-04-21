import LiquidEther from "@/components/LiquidEther"

export function LandingBackground() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#f6f8ff_0%,#f2f5ff_34%,#ffffff_35%,#ffffff_59%,#eef2ff_60%,#eef2ff_84%,#f9fbff_85%,#f9fbff_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-55">
        <LiquidEther></LiquidEther>
      </div>
    </>
  )
}
