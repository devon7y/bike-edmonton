// @ts-nocheck
export const names =
  'plain.patchNew.patchOld.patchConcrete.patchTar.tar.crack.crackWide.crazing.brokenA.brokenB.oil.drip.tyre.laneOil.gum.stain.stainB.splat.puddle.damp.grime.foot.utility.coverSewer.coverElectric.coverWater.coverSteam.coverGas.coverValve.coverCoal.coverPhone.coverBox.drain.vent.cellarTread.cellarRust.vaultViolet.vaultGreen.leaves.leavesB.leavesC.litter.driftLeaves.driftLitter.scraps.arrowAhead.arrowLeft.arrowRight.arrowAheadLeft.arrowAheadRight.bike.sharrow.diamond.wordBus.wordOnly.wordStop.wordSchool.wordXing.wordSlow.wordLook.chalk.confetti.snowmelt.rust.soot.poster1.poster2.poster3.poster4.posterTorn.stickers1.stickers2.stickers3.tag1.tag2.tag3.tag4.tag5.tag6.piece1.piece2.piece3.stencil1.stencil2.ghost1.ghost2.ivyShade'.split(
    '.',
  );
const byKey = new Map(names.map((name, index) => [name, index]));
export const markOf = (e) => byKey.get(e) ?? 0;
