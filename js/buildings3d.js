(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  const BUILDING_STYLES = {
    terracotta_bazaar: {
      height: 2.75,
      wallLight: '#e3906c',
      wallDark: '#9c4c45',
      frontShade: '#692a34',
      plinth: '#753437',
      trim: '#f0c48a',
      roofTop: '#8f463e',
      parapet: '#c97255',
      awning: 'striped',
      roofType: 'parapet',
      hasBalcony: true,
      hasLadder: false
    },
    cream_cafe: {
      height: 2.65,
      wallLight: '#f2dec2',
      wallDark: '#b88f6e',
      frontShade: '#6f4e48',
      plinth: '#8c604b',
      trim: '#ffe2a8',
      roofTop: '#9c7860',
      parapet: '#e0c49d',
      awning: 'crimson',
      roofType: 'parapet',
      hasBalcony: true,
      hasLadder: false
    },
    windtower: {
      height: 2.35,
      wallLight: '#ebd6ba',
      wallDark: '#a6876d',
      frontShade: '#61463e',
      plinth: '#785745',
      trim: '#5c3621',
      roofTop: '#8a6c56',
      parapet: '#cfb391',
      awning: 'none',
      roofType: 'windtower',
      hasBalcony: false,
      hasLadder: true
    },
    medina_indigo: {
      height: 2.85,
      wallLight: '#5a7bb8',
      wallDark: '#2e4178',
      frontShade: '#1b244c',
      plinth: '#40538c',
      trim: '#f5ede0',
      roofTop: '#263663',
      parapet: '#e8dfd2',
      awning: 'none',
      roofType: 'terracotta_eave',
      hasBalcony: true,
      hasLadder: false
    },
    pearl_dome: {
      height: 2.52,
      wallLight: '#f3e7d5',
      wallDark: '#b49b8c',
      frontShade: '#6c5354',
      plinth: '#35746e',
      trim: '#35746e',
      roofTop: '#a38b7d',
      parapet: '#e6d6c2',
      awning: 'none',
      roofType: 'dome',
      hasBalcony: false,
      hasLadder: false
    },
    saffron_souq: {
      height: 2.18,
      wallLight: '#e2ad60',
      wallDark: '#996436',
      frontShade: '#5c3626',
      plinth: '#6e3f2d',
      trim: '#f4ca78',
      roofTop: '#7c4f2b',
      parapet: '#c9934c',
      awning: 'burgundy',
      roofType: 'parapet',
      hasBalcony: false,
      hasLadder: true
    }
  };

  function fillQuad(ctx, p0, p1, p2, p3, fill, stroke, lineW = 1.2) {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.stroke();
    }
  }

  function draw3DArchOnWall(ctx, project, lane, z1, z2, yBot, yTop, fillStyle, frameStyle) {
    const zMid = (z1 + z2) * 0.5;
    const ySpring = yBot + (yTop - yBot) * 0.60;
    const b1 = project(lane, yBot, z1);
    const s1 = project(lane, ySpring, z1);
    const top = project(lane, yTop, zMid);
    const s2 = project(lane, ySpring, z2);
    const b2 = project(lane, yBot, z2);

    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(s1.x, s1.y);
    ctx.quadraticCurveTo(project(lane, yTop * 0.96, z1).x, project(lane, yTop * 0.96, z1).y, top.x, top.y);
    ctx.quadraticCurveTo(project(lane, yTop * 0.96, z2).x, project(lane, yTop * 0.96, z2).y, s2.x, s2.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.closePath();

    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (frameStyle) {
      ctx.strokeStyle = frameStyle;
      ctx.lineWidth = Math.max(1.2, 2.4 * b1.scale);
      ctx.stroke();
    }
  }

  function draw3DBox(ctx, project, l1, l2, y1, y2, zF, zB, colors, visibleSide) {
    // 8 corners
    const flb = project(l1, y1, zF);
    const frb = project(l2, y1, zF);
    const frt = project(l2, y2, zF);
    const flt = project(l1, y2, zF);

    const blb = project(l1, y1, zB);
    const brb = project(l2, y1, zB);
    const brt = project(l2, y2, zB);
    const blt = project(l1, y2, zB);

    // Side face (whichever faces toward camera center)
    if (visibleSide < 0) {
      fillQuad(ctx, flb, blb, blt, flt, colors.side, colors.stroke, 1.5);
    } else if (visibleSide > 0) {
      fillQuad(ctx, frb, brb, brt, frt, colors.side, colors.stroke, 1.5);
    }

    // Top face
    fillQuad(ctx, flt, frt, brt, blt, colors.top, colors.stroke, 1.5);

    // Front face
    fillQuad(ctx, flb, frb, frt, flt, colors.front, colors.stroke, 1.6);

    return { flb, frb, frt, flt, blb, brb, brt, blt };
  }

  function drawCrateXBrace(ctx, p0, p1, p2, p3, color, lineW) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, lineW);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.stroke();
  }

  LanternRun.Render3D = {
    drawBuilding(ctx, project, e) {
      const style = BUILDING_STYLES[e.type] || BUILDING_STYLES.terracotta_bazaar;
      const side = e.lane < 0 ? -1 : 1;
      const inner = side * 2.02;
      const outer = side * 3.95;
      const zF = e.z;
      const zB = e.z + 0.145;
      const H = style.height;

      // Project key corners
      const fInBot = project(inner, 0, zF);
      const fOutBot = project(outer, 0, zF);
      const fOutTop = project(outer, H, zF);
      const fInTop = project(inner, H, zF);

      const bInBot = project(inner, 0, zB);
      const bInTop = project(inner, H, zB);

      // 1. Street-facing long 3D facade wall (lit warmly toward the promenade)
      const wallGrad = ctx.createLinearGradient(fInBot.x, fInTop.y, fInBot.x, fInBot.y);
      wallGrad.addColorStop(0, style.wallLight);
      wallGrad.addColorStop(1, style.wallDark);
      fillQuad(ctx, fInBot, bInBot, bInTop, fInTop, wallGrad, 'rgba(36, 12, 26, 0.45)', 1.2);

      // 2. Plinth / lower stone band on street-facing wall
      const pF = project(inner, 0.34, zF);
      const pB = project(inner, 0.34, zB);
      fillQuad(ctx, fInBot, bInBot, pB, pF, style.plinth);

      // 3. Cornice / roofline trim on street-facing wall
      const tF0 = project(inner, H - 0.14, zF);
      const tB0 = project(inner, H - 0.14, zB);
      fillQuad(ctx, tF0, tB0, bInTop, fInTop, style.trim);

      // 4. Recessed ground-floor Arabian pointed arch shop/doorway
      const zMid = (zF + zB) * 0.5;
      const archCenter = project(inner, 0.72, zMid);
      const archGlow = ctx.createRadialGradient(
        archCenter.x,
        archCenter.y,
        2,
        archCenter.x,
        archCenter.y,
        Math.max(10, 44 * fInBot.scale)
      );
      archGlow.addColorStop(0, '#fff7c4');
      archGlow.addColorStop(0.5, '#ffad3d');
      archGlow.addColorStop(1, '#581a24');
      draw3DArchOnWall(ctx, project, inner, zF + 0.025, zB - 0.025, 0, 1.38, archGlow, '#441a14');

      // 5. Upper-story glowing arched windows (on tall 2-story buildings)
      if (H >= 2.45) {
        [
          [zF + 0.022, zF + 0.062],
          [zB - 0.062, zB - 0.022]
        ].forEach(([wz1, wz2]) => {
          const wc = project(inner, 1.98, (wz1 + wz2) * 0.5);
          const wg = ctx.createRadialGradient(wc.x, wc.y, 1, wc.x, wc.y, Math.max(6, 20 * fInBot.scale));
          wg.addColorStop(0, '#fff7c7');
          wg.addColorStop(0.65, '#f29f38');
          wg.addColorStop(1, '#61241c');
          draw3DArchOnWall(ctx, project, inner, wz1, wz2, 1.66, 2.26, wg, '#3e1a14');
        });
      }

      // 6. Camera-facing front end-wall (twilight shadow side gives crisp 3D box depth)
      fillQuad(ctx, fInBot, fOutBot, fOutTop, fInTop, style.frontShade, 'rgba(26, 8, 22, 0.55)', 1.2);

      // 7. 3D Roof Surface, Overhanging Roof Border Cornice & Raised Parapet Walls
      const bOutTop = project(outer, H, zB);
      fillQuad(ctx, fInTop, fOutTop, bOutTop, bInTop, style.roofTop, 'rgba(28, 10, 22, 0.4)', 1.1);

      // Overhanging roof border / stone cornice along street & front edge
      const eaveIn = inner - side * 0.08;
      const eaveOut = outer;
      fillQuad(
        ctx,
        project(eaveIn, H - 0.09, zF - 0.004),
        project(eaveIn, H - 0.09, zB),
        project(eaveIn, H + 0.06, zB),
        project(eaveIn, H + 0.06, zF - 0.004),
        style.parapet,
        '#3a1814',
        1.1
      );
      fillQuad(
        ctx,
        project(eaveIn, H - 0.09, zF - 0.004),
        project(eaveOut, H - 0.09, zF - 0.004),
        project(eaveOut, H + 0.06, zF - 0.004),
        project(eaveIn, H + 0.06, zF - 0.004),
        style.frontShade,
        '#2d110e',
        1.1
      );

      // Raised roof parapet / merlon coping border along roofline
      if (style.roofType === 'parapet' || style.roofType === 'dome') {
        const mCount = 3;
        for (let m = 0; m < mCount; m++) {
          const mz1 = zF + 0.014 + m * 0.044;
          const mz2 = mz1 + 0.028;
          fillQuad(
            ctx,
            project(eaveIn, H + 0.06, mz1),
            project(eaveIn, H + 0.06, mz2),
            project(eaveIn, H + 0.18, mz2),
            project(eaveIn, H + 0.18, mz1),
            style.parapet,
            '#3a1814',
            1.0
          );
        }
      }

      // 8. Rooftop 3D architectural features (Windtower, Dome, or Terracotta Eave)
      if (style.roofType === 'windtower') {
        const wtIn = side * 2.15;
        const wtOut = side * 2.95;
        const wtZ1 = zF + 0.032;
        const wtZ2 = zB - 0.032;
        const wtTop = H + 0.92;
        const w0 = project(wtIn, H, wtZ1);
        const w1 = project(wtIn, H, wtZ2);
        const w2 = project(wtIn, wtTop, wtZ2);
        const w3 = project(wtIn, wtTop, wtZ1);
        fillQuad(ctx, w0, w1, w2, w3, style.wallLight, '#472a20', 1.2);

        // Windtower roof border cap
        fillQuad(
          ctx,
          project(wtIn - side * 0.05, wtTop - 0.06, wtZ1 - 0.004),
          project(wtIn - side * 0.05, wtTop - 0.06, wtZ2 + 0.004),
          project(wtIn - side * 0.05, wtTop + 0.05, wtZ2 + 0.004),
          project(wtIn - side * 0.05, wtTop + 0.05, wtZ1 - 0.004),
          style.trim,
          '#2e170d',
          1.1
        );

        const wf0 = project(wtIn, H, wtZ1);
        const wf1 = project(wtOut, H, wtZ1);
        const wf2 = project(wtOut, wtTop, wtZ1);
        const wf3 = project(wtIn, wtTop, wtZ1);
        fillQuad(ctx, wf0, wf1, wf2, wf3, style.frontShade, '#381f18', 1.2);
      } else if (style.roofType === 'dome') {
        const dc = project(side * 2.55, H + 0.06, zMid);
        const r = Math.max(8, 54 * dc.scale);
        const dg = ctx.createRadialGradient(dc.x - r * 0.25, dc.y - r * 0.55, 2, dc.x, dc.y - r * 0.35, r);
        dg.addColorStop(0, '#ffe3a3');
        dg.addColorStop(0.58, '#c99352');
        dg.addColorStop(1, '#613a2e');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dc.x, dc.y, r, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#47241a';
        ctx.lineWidth = Math.max(1, 2 * dc.scale);
        ctx.stroke();
      } else if (style.roofType === 'terracotta_eave') {
        const eaveEdge = inner - side * 0.24;
        fillQuad(
          ctx,
          project(inner, H + 0.04, zF),
          project(inner, H + 0.04, zB),
          project(eaveEdge, H - 0.14, zB),
          project(eaveEdge, H - 0.14, zF),
          '#b8543c',
          '#471a12',
          1.1
        );
      }

      // 9. Projecting 3D Wooden Balcony with Carved Railings
      if (style.hasBalcony) {
        const balEdge = inner - side * 0.28;
        const balZ1 = zF + 0.022;
        const balZ2 = zB - 0.022;
        const balY = 1.50;
        const railTop = 1.80;

        // Balcony floor slab + front shadow edge
        fillQuad(
          ctx,
          project(inner, balY, balZ1),
          project(balEdge, balY, balZ1),
          project(balEdge, balY, balZ2),
          project(inner, balY, balZ2),
          '#69381d',
          '#2e1307',
          1.0
        );
        fillQuad(
          ctx,
          project(inner, balY - 0.07, balZ1),
          project(balEdge, balY - 0.07, balZ1),
          project(balEdge, balY, balZ1),
          project(inner, balY, balZ1),
          '#3d1d0c'
        );

        // Front & street-side wooden railing faces
        fillQuad(
          ctx,
          project(balEdge, balY, balZ1),
          project(balEdge, balY, balZ2),
          project(balEdge, railTop, balZ2),
          project(balEdge, railTop, balZ1),
          'rgba(108, 56, 26, 0.88)',
          '#381909',
          1.2
        );
        fillQuad(
          ctx,
          project(inner, balY, balZ1),
          project(balEdge, balY, balZ1),
          project(balEdge, railTop, balZ1),
          project(inner, railTop, balZ1),
          '#4d2612',
          '#2e1307',
          1.1
        );

        // Balcony vertical balusters
        ctx.strokeStyle = '#d9a466';
        ctx.lineWidth = Math.max(1, 1.8 * fInBot.scale);
        for (let b = 1; b <= 3; b++) {
          const bz = balZ1 + ((balZ2 - balZ1) * b) / 4;
          const pBot = project(balEdge, balY, bz);
          const pTop = project(balEdge, railTop, bz);
          ctx.beginPath();
          ctx.moveTo(pBot.x, pBot.y);
          ctx.lineTo(pTop.x, pTop.y);
          ctx.stroke();
        }
      }

      // 10. 3D Exterior Wooden Ladder leaning to roof terrace
      if (style.hasLadder) {
        const ladZ1 = zF + 0.026;
        const ladZ2 = ladZ1 + 0.022;
        const ladBotLane = inner - side * 0.22;
        const ladTopLane = inner - side * 0.07;
        const ladTopY = H + 0.08;

        const l1B = project(ladBotLane, 0.02, ladZ1);
        const l1T = project(ladTopLane, ladTopY, ladZ1);
        const l2B = project(ladBotLane, 0.02, ladZ2);
        const l2T = project(ladTopLane, ladTopY, ladZ2);

        ctx.strokeStyle = '#5c2d13';
        ctx.lineWidth = Math.max(1.5, 3.2 * l1B.scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(l1B.x, l1B.y);
        ctx.lineTo(l1T.x, l1T.y);
        ctx.moveTo(l2B.x, l2B.y);
        ctx.lineTo(l2T.x, l2T.y);
        ctx.stroke();

        // Ladder rungs
        ctx.strokeStyle = '#9c582b';
        ctx.lineWidth = Math.max(1, 2.2 * l1B.scale);
        for (let r = 1; r <= 7; r++) {
          const rt = r / 8;
          const rl = ladBotLane + (ladTopLane - ladBotLane) * rt;
          const ry = 0.02 + (ladTopY - 0.02) * rt;
          const rp1 = project(rl, ry, ladZ1);
          const rp2 = project(rl, ry, ladZ2);
          ctx.beginPath();
          ctx.moveTo(rp1.x, rp1.y);
          ctx.lineTo(rp2.x, rp2.y);
          ctx.stroke();
        }
      }

      // 11. 3D Projecting Market Awning + Hanging Lantern over sidewalk
      if (style.awning !== 'none') {
        const edgeLane = inner - side * 0.44;
        const aTopY = 1.46;
        const aBotY = 1.15;

        const aFTop = project(inner, aTopY, zF + 0.006);
        const aBTop = project(inner, aTopY, zB - 0.006);
        const aFBot = project(edgeLane, aBotY, zF + 0.006);
        const aBBot = project(edgeLane, aBotY, zB - 0.006);

        if (style.awning === 'striped') {
          const stripes = 6;
          for (let s = 0; s < stripes; s++) {
            const t0 = s / stripes;
            const t1 = (s + 1) / stripes;
            const zs0 = zF + 0.006 + (zB - zF - 0.012) * t0;
            const zs1 = zF + 0.006 + (zB - zF - 0.012) * t1;
            fillQuad(
              ctx,
              project(inner, aTopY, zs0),
              project(inner, aTopY, zs1),
              project(edgeLane, aBotY, zs1),
              project(edgeLane, aBotY, zs0),
              s % 2 === 0 ? '#cf253c' : '#fff2d6'
            );
          }
        } else {
          const awCol = style.awning === 'crimson' ? '#b81d3c' : '#7a1c3a';
          fillQuad(ctx, aFTop, aBTop, aBBot, aFBot, awCol, '#3d0b18', 1.1);
        }

        // Front triangular awning end-cap (opaque solid shade)
        const aFWallBot = project(inner, aBotY, zF + 0.006);
        ctx.fillStyle = '#5e1123';
        ctx.beginPath();
        ctx.moveTo(aFTop.x, aFTop.y);
        ctx.lineTo(aFBot.x, aFBot.y);
        ctx.lineTo(aFWallBot.x, aFWallBot.y);
        ctx.closePath();
        ctx.fill();

        // Hanging warm glowing brass lantern suspended beneath awning
        const lPos = project(inner - side * 0.25, 0.92, zMid);
        const lr = Math.max(4, 17 * lPos.scale);
        const lg = ctx.createRadialGradient(lPos.x, lPos.y, 1, lPos.x, lPos.y, lr);
        lg.addColorStop(0, 'rgba(255, 248, 192, 0.95)');
        lg.addColorStop(0.45, 'rgba(255, 185, 58, 0.55)');
        lg.addColorStop(1, 'rgba(255, 120, 20, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lPos.x, lPos.y, lr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffe588';
        ctx.beginPath();
        ctx.arc(lPos.x, lPos.y, Math.max(1.8, 4.2 * lPos.scale), 0, Math.PI * 2);
        ctx.fill();
      }
    },

    drawObstacle(ctx, project, e, cameraLane) {
      // Determine which side face is visible to the camera
      const visibleSide = e.lane < cameraLane - 0.08 ? 1 : e.lane > cameraLane + 0.08 ? -1 : 0;

      if (e.type === 'crates') {
        const crateColors = {
          front: '#cf7c2e',
          top: '#f0b663',
          side: '#944b16',
          stroke: '#471e05'
        };
        // Bottom 3D crate
        const bot = draw3DBox(ctx, project, e.lane - 0.36, e.lane + 0.36, 0, 0.62, e.z, e.z + 0.056, crateColors, visibleSide);
        drawCrateXBrace(ctx, bot.flb, bot.frb, bot.frt, bot.flt, '#ebb05e', 3.5 * bot.flb.scale);

        // Top 3D crate (slightly offset for authentic stacked silhouette)
        const shift = e.lane <= 0 ? 0.04 : -0.04;
        const top = draw3DBox(
          ctx,
          project,
          e.lane - 0.30 + shift,
          e.lane + 0.30 + shift,
          0.62,
          1.16,
          e.z + 0.006,
          e.z + 0.052,
          crateColors,
          visibleSide
        );
        drawCrateXBrace(ctx, top.flb, top.frb, top.frt, top.flt, '#ebb05e', 3 * top.flb.scale);
        return;
      }

      if (e.type === 'barrier') {
        const legColors = {
          front: '#6d3316',
          top: '#8c4722',
          side: '#451d09',
          stroke: '#290f03'
        };
        // Two 3D timber legs
        draw3DBox(ctx, project, e.lane - 0.36, e.lane - 0.27, 0, 0.56, e.z, e.z + 0.024, legColors, visibleSide);
        draw3DBox(ctx, project, e.lane + 0.27, e.lane + 0.36, 0, 0.56, e.z, e.z + 0.024, legColors, visibleSide);

        // 3D striped crossbar
        const barColors = {
          front: '#fff2d4',
          top: '#ffe4a8',
          side: '#b8323e',
          stroke: '#4e1608'
        };
        const bar = draw3DBox(ctx, project, e.lane - 0.42, e.lane + 0.42, 0.28, 0.62, e.z - 0.004, e.z + 0.022, barColors, visibleSide);

        // Crisp red diagonal stripes across front face
        const stripes = 5;
        for (let i = 0; i < stripes; i++) {
          if (i % 2 !== 0) continue;
          const x0 = e.lane - 0.42 + (0.84 * i) / stripes;
          const x1 = e.lane - 0.42 + (0.84 * (i + 1)) / stripes;
          fillQuad(
            ctx,
            project(x0, 0.28, e.z - 0.004),
            project(x1, 0.28, e.z - 0.004),
            project(x1, 0.62, e.z - 0.004),
            project(x0, 0.62, e.z - 0.004),
            '#d1263d',
            '#4e1608',
            0.8
          );
        }
        // Re-stroke outer front edge cleanly
        fillQuad(ctx, bar.flb, bar.frb, bar.frt, bar.flt, null, '#4e1608', 1.6);
        return;
      }

      if (e.type === 'banner') {
        const postColors = {
          front: '#824219',
          top: '#a85926',
          side: '#4d2309',
          stroke: '#2b1003'
        };
        // Two tall 3D posts leaving open space underneath to slide through
        draw3DBox(ctx, project, e.lane - 0.44, e.lane - 0.37, 0, 1.48, e.z, e.z + 0.02, postColors, visibleSide);
        draw3DBox(ctx, project, e.lane + 0.37, e.lane + 0.44, 0, 1.48, e.z, e.z + 0.02, postColors, visibleSide);

        // 3D overhead crimson-and-gold bazaar banner
        const banColors = {
          front: '#b51b3b',
          top: '#e03e56',
          side: '#700b21',
          stroke: '#ffd466'
        };
        const ban = draw3DBox(ctx, project, e.lane - 0.46, e.lane + 0.46, 0.78, 1.44, e.z - 0.005, e.z + 0.036, banColors, visibleSide);

        // Downward gold chevrons ("slide under")
        const midX = (ban.flb.x + ban.frb.x) * 0.5;
        const midY = (ban.flb.y + ban.flt.y) * 0.5;
        const chev = Math.max(4, 11 * ban.flb.scale);
        ctx.strokeStyle = '#ffec9c';
        ctx.lineWidth = Math.max(1.5, 3.2 * ban.flb.scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(midX - chev, midY - chev * 0.4);
        ctx.lineTo(midX, midY + chev * 0.45);
        ctx.lineTo(midX + chev, midY - chev * 0.4);
        ctx.stroke();
      }
    }
  };
})(window);
