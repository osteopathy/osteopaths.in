import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { PrivacyPreview, TermsPreview } from "./LegalPagesPreview";

export default function LegalPagesCanvas() {
  return (
    <Canvas name="Legal Pages" backgroundColor="#e5e9df">
      <Storyboard id="TermsAndConditions" name="Terms and Conditions" component={TermsPreview} layout={{ x: 0, y: 0, width: 1180, height: 920 }} />
      <Storyboard id="PrivacyPolicy" name="Privacy Policy" component={PrivacyPreview} layout={{ x: 1240, y: 0, width: 1180, height: 920 }} />
    </Canvas>
  );
}
