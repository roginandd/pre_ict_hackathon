import Particles from "@/components/Particles"

export function LandingBackground() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#f6f8ff_0%,#f2f5ff_34%,#ffffff_35%,#ffffff_59%,#eef2ff_60%,#eef2ff_84%,#f9fbff_85%,#f9fbff_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-55">
        <Particles
          alphaParticles
          cameraDistance={19}
          className="h-full w-full"
          moveParticlesOnHover
          particleBaseSize={70}
          particleColors={["#d8e2ff", "#adc6ff", "#64a8fe"]}
          particleCount={110}
          particleHoverFactor={0.2}
          particleSpread={7}
          pixelRatio={1}
          sizeRandomness={0.8}
          speed={0.05}
        />
      </div>
    </>
  )
}
