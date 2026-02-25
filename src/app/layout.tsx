import type { ReactNode } from "react";
import Script from "next/script";
import { Poppins } from "next/font/google";
import "./globals.css";

export const metadata = {
  title: "Anagram Solver | Word Domination Toolkit",
  description: "Fast anagram solver and word finder with pattern filters, length grouping, and Word Domination support."
};

type RootLayoutProps = {
  children: ReactNode;
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <div id="ui-root">{children}</div>
        <Script id="zoom-lock" strategy="afterInteractive">
          {`(function(){
            var d=document.documentElement, vv=window.visualViewport;
            var curZ=1, curW=0, curH=0, tgtZ=1, tgtW=0, tgtH=0, raf=0;
            var baseDPR=window.devicePixelRatio||1;
            function inferFromDPR(){var cur=window.devicePixelRatio||1;return (baseDPR&&cur)?(baseDPR/cur):1}
            function chooseZ(){
              var zVV = (vv&&typeof vv.scale==='number')?(1/ vv.scale):1;
              var zDPR = inferFromDPR();
              var zv = isFinite(zVV)?zVV:1, zd = isFinite(zDPR)?zDPR:1;
              var z = Math.abs(zv-1) < Math.abs(zd-1) ? zv : zd;
              if (Math.abs(z-1) < 0.01) z = 1;
              return z;
            }
            function readTarget(){
              var z = chooseZ();
              var w = (vv? vv.width : window.innerWidth) / z;
              var h = (vv? vv.height: window.innerHeight) / z;
              tgtZ = z; tgtW = w; tgtH = h;
            }
            function commit(z,w,h){
              d.style.setProperty('--ui-zoom', z.toFixed(4));
              d.style.setProperty('--ui-w', w.toFixed(2)+'px');
              d.style.setProperty('--ui-h', h.toFixed(2)+'px');
            }
            function animate(){
              var alpha = 0.22;
              curZ += (tgtZ - curZ) * alpha;
              curW += (tgtW - curW) * alpha;
              curH += (tgtH - curH) * alpha;
              if (Math.abs(tgtZ-curZ) < 0.0005) curZ = tgtZ;
              if (Math.abs(tgtW-curW) < 0.5) curW = tgtW;
              if (Math.abs(tgtH-curH) < 0.5) curH = tgtH;
              commit(curZ, curW, curH);
              if (curZ!==tgtZ || Math.abs(curW-tgtW)>0.5 || Math.abs(curH-tgtH)>0.5) {
                raf = requestAnimationFrame(animate);
              } else {
                raf = 0;
              }
            }
            function schedule(){
              readTarget();
              if (!raf) raf = requestAnimationFrame(animate);
            }
            // Initial: run twice to avoid initial tiny size at 100%
            schedule();
            setTimeout(schedule, 0);
            if (vv){
              vv.addEventListener('resize', schedule);
              vv.addEventListener('scroll', schedule);
            }
            window.addEventListener('resize', schedule);
            window.addEventListener('pageshow', schedule);
            window.addEventListener('load', schedule);

            // Inverse-zoom wheel scrolling
            function wheelHandler(e){
              try{
                var z = curZ || 1;
                if (z !== 1){
                  e.preventDefault();
                  var scale = 1 / z;
                  window.scrollBy({ top: e.deltaY * scale, left: e.deltaX * scale, behavior: 'auto' });
                }
              }catch(_){}
            }
            window.addEventListener('wheel', wheelHandler, { passive: false });
          })();`}
        </Script>
      </body>
    </html>
  );
}
