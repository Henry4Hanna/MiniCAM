# MINI CAM -> Fusion 360 job builder (by Ryan Nguyen)
# Rebuilds a MINI CAM job inside Fusion 360: part model (2D outline extruded, pockets and holes cut),
# vise / fixture bodies, a CAM setup with stock and WCS, the tool library and the operations.
# Every step is wrapped so one failure (e.g. an API change) never stops the rest; a report is shown at the end.
import adsk.core, adsk.fusion, adsk.cam, json, traceback

IN = 2.54  # MINI CAM works in inches, Fusion's internal unit is cm

STRATEGY = {'face': 'face', 'adaptive': 'adaptive2d', 'pocket': 'pocket2d', 'contour': 'contour2d',
            'chamfer': 'chamfer2d', 'drill': 'drill', 'spot': 'drill', 'tap': 'drill', 'ream': 'drill',
            'circ': 'circular', 'bore': 'bore', 'slot': 'slot', 'thread': 'thread', 'engrave': 'engrave',
            'rest': 'adaptive2d', 'surfRough': 'adaptive', 'surfFinish': 'parallel', 'scallop': 'scallop',
            'pencil': 'pencil', 'trace': 'trace2d'}


def _pt(p, z=0.0):
    return adsk.core.Point3D.create(p[0] * IN, p[1] * IN, z * IN)


def _pip(p, poly):
    x, y, inside = p[0], p[1], False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def _poly(sk, pts):
    L = sk.sketchCurves.sketchLines
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        if abs(a[0] - b[0]) + abs(a[1] - b[1]) > 1e-7:
            L.addByTwoPoints(_pt(a), _pt(b))


def _biggest(sk):
    best, area = None, -1
    for p in sk.profiles:
        a = p.areaProperties().area
        if a > area:
            best, area = p, a
    return best


def _set(params, name, expr, log=None):
    try:
        p = params.itemByName(name)
        if p:
            p.expression = expr
            return True
    except Exception:
        if log is not None:
            log.append('param ' + name)
    return False


def _tool_json(job):
    u = job.get('units', 'in')
    unit = 'millimeters' if u == 'mm' else 'inches'
    k = 25.4 if u == 'mm' else 1.0
    T = {'flat': 'flat end mill', 'ball': 'ball end mill', 'bull': 'bull nose end mill', 'face': 'face mill',
         'chamfer': 'chamfer mill', 'spot': 'spot drill', 'drill': 'drill', 'tap': 'tap right hand',
         'reamer': 'reamer', 'threadmill': 'thread mill', 'bore': 'boring bar', 'engrave': 'chamfer mill',
         'cornerround': 'radius mill', 'dovetail': 'dovetail mill', 'lollipop': 'lollipop mill'}
    data = []
    for t in job.get('tools', []):
        g = {'DC': t['dia'] * k, 'NOF': t.get('flutes', 2), 'LCF': (t.get('loc') or t['dia'] * 3) * k,
             'OAL': (t.get('oal') or 3) * k, 'SFDM': t['dia'] * k, 'LB': ((t.get('oal') or 3) * 0.6) * k,
             'shoulder-length': ((t.get('loc') or t['dia'] * 3) * 1.05) * k, 'RE': (t.get('cornerR') or 0) * k,
             'HAND': True, 'CSP': False}
        if t['type'] == 'ball':
            g['RE'] = t['dia'] / 2 * k
        if t['type'] in ('drill', 'spot'):
            g['SIG'] = t.get('tipAngle') or 118
        if t['type'] in ('chamfer', 'engrave'):
            g['TA'] = (t.get('tipAngle') or 90) / 2
            g['tip-diameter'] = (t.get('tipDia') or 0) * k
        if t['type'] in ('tap', 'threadmill'):
            g['TP'] = (t.get('pitch') or 0.05) * k
            g['thread-profile-angle'] = 60
        pre = t.get('preset') or {}
        data.append({'type': T.get(t['type'], 'flat end mill'), 'unit': unit, 'description': t.get('desc', ''),
                     'guid': t.get('guid'), 'BMC': 'hss' if t.get('mat') == 'hss' else 'carbide',
                     'GRADE': 'Mill Generic', 'vendor': 'MINI CAM', 'product-id': 'T%d' % t['num'],
                     'geometry': g,
                     'post-process': {'number': t['num'], 'length-offset': t['num'], 'diameter-offset': t['num'],
                                      'turret': 0, 'comment': t.get('desc', ''), 'manual-tool-change': False,
                                      'break-control': False, 'live': True},
                     'start-values': {'presets': [{'guid': t.get('pguid'), 'name': 'MINI CAM',
                                                   'n': pre.get('rpm', 5000), 'v_f': pre.get('feed', 20) * k,
                                                   'v_f_plunge': pre.get('plunge', 10) * k,
                                                   'v_f_ramp': pre.get('feed', 20) * k, 'tool-coolant': 'flood',
                                                   'use-stepdown': bool(pre.get('doc')), 'stepdown': (pre.get('doc') or 0) * k,
                                                   'use-stepover': bool(pre.get('woc')), 'stepover': (pre.get('woc') or 0) * k}]}})
    return {'data': data, 'version': 13}


def build_job(job, app=None, ui=None):
    app = app or adsk.core.Application.get()
    ui = ui or app.userInterface
    done, miss = [], []
    T = float(job['thick'])
    doc = app.documents.add(adsk.core.DocumentTypes.FusionDesignDocumentType)
    try:
        doc.name = job.get('name') or 'MINI CAM job'
    except Exception:
        pass
    des = adsk.fusion.Design.cast(app.activeProduct)
    try:
        des.fusionUnitsManager.distanceDisplayUnits = (adsk.fusion.DistanceUnits.MillimeterDistanceUnits
                                                     if job.get('units') == 'mm' else adsk.fusion.DistanceUnits.InchDistanceUnits)
    except Exception:
        pass
    root = des.rootComponent
    ext = root.features.extrudeFeatures
    body = None
    # ---- part: outer outline extruded down from Z0 (top of part = WCS Z0 like in MINI CAM)
    try:
        sk = root.sketches.add(root.xYConstructionPlane)
        sk.name = 'MINI CAM outline'
        outs = job.get('outlines') or []
        if not outs:
            s = job['stock']
            outs = [[[s['x0'], s['y0']], [s['x1'], s['y0']], [s['x1'], s['y1']], [s['x0'], s['y1']]]]
        for lp in outs:
            _poly(sk, lp)
        prof = _biggest(sk)
        ei = ext.createInput(prof, adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
        ei.setDistanceExtent(False, adsk.core.ValueInput.createByReal(-T * IN))
        body = ext.add(ei).bodies.item(0)
        body.name = job.get('name') or 'Part'
        done.append('part model')
    except Exception:
        miss.append('part model: ' + traceback.format_exc().splitlines()[-1])
    # ---- pockets and holes cut from the top
    if body:
        for f in job.get('cuts', []):
            try:
                sk = root.sketches.add(root.xYConstructionPlane)
                sk.name = 'MINI CAM ' + f['id']
                if f['kind'] == 'holes':
                    for p in f['pts']:
                        sk.sketchCurves.sketchCircles.addByCenterRadius(_pt(p), f['dia'] / 2 * IN)
                else:
                    _poly(sk, f['loop'])
                    for isl in f.get('islands', []):
                        _poly(sk, isl)
                col = adsk.core.ObjectCollection.create()
                for p in sk.profiles:
                    c = p.areaProperties().centroid
                    q = [c.x / IN, c.y / IN]
                    if f['kind'] == 'holes' or (_pip(q, f['loop']) and not any(_pip(q, i) for i in f.get('islands', []))):
                        col.add(p)
                if col.count == 0:
                    continue
                d = min(float(f.get('depth') or T), T)
                ei = ext.createInput(col, adsk.fusion.FeatureOperations.CutFeatureOperation)
                if d >= T - 1e-4:
                    ei.setAllExtent(adsk.fusion.ExtentDirections.NegativeExtentDirection)
                else:
                    ei.setDistanceExtent(False, adsk.core.ValueInput.createByReal(-d * IN))
                ei.participantBodies = [body]
                ext.add(ei)
            except Exception:
                miss.append('cut ' + f['id'] + ': ' + traceback.format_exc().splitlines()[-1])
        done.append('%d pocket / hole cuts' % len(job.get('cuts', [])))
    # ---- fixture bodies (vise jaws + parallels) in their own component
    fx = job.get('fixture') or {}
    if fx.get('type') in ('vise', 'softjaw'):
        try:
            occ = root.occurrences.addNewComponent(adsk.core.Matrix3D.create())
            fc = occ.component
            fc.name = 'Fixture - vise'
            s = job['stock']
            par, jawH = fx.get('parH', 0.5), fx.get('jawH', 1.75)
            zb = s['z0']  # stock bottom
            base = zb - par
            jt = min(base + jawH, 0.0)
            L = max(s['x1'] - s['x0'] + 0.8, fx.get('vise', 6))
            xc = (s['x0'] + s['x1']) / 2
            boxes = [((xc - L / 2, s['y0'] - 1.9), (xc + L / 2, s['y0']), base, jt),
                     ((xc - L / 2, s['y1']), (xc + L / 2, s['y1'] + 1.9), base, jt),
                     ((s['x0'] + 0.1, s['y0'] + 0.02), (s['x1'] - 0.1, s['y0'] + 0.27), base, zb),
                     ((s['x0'] + 0.1, s['y1'] - 0.27), (s['x1'] - 0.1, s['y1'] - 0.02), base, zb)]
            pl = fc.constructionPlanes
            for (a, b, z0, z1) in boxes:
                pi = pl.createInput()
                pi.setByOffset(fc.xYConstructionPlane, adsk.core.ValueInput.createByReal(z0 * IN))
                sk = fc.sketches.add(pl.add(pi))
                sk.sketchCurves.sketchLines.addTwoPointRectangle(_pt(a), _pt(b))
                ei = fc.features.extrudeFeatures.createInput(sk.profiles.item(0), adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
                ei.setDistanceExtent(False, adsk.core.ValueInput.createByReal((z1 - z0) * IN))
                fc.features.extrudeFeatures.add(ei)
            done.append('vise fixture')
        except Exception:
            miss.append('fixture: ' + traceback.format_exc().splitlines()[-1])
    # ---- CAM: setup, stock, WCS, tools, operations
    cam = None
    try:
        ws = ui.workspaces.itemById('CAMEnvironment')
        if ws:
            ws.activate()
        cam = adsk.cam.CAM.cast(doc.products.itemByProductType('CAMProductType'))
    except Exception:
        miss.append('CAM workspace')
    if not cam or not body:
        _report(ui, done, miss)
        return
    setups = {}
    for su in sorted(set(o.get('setup', 'op1') for o in job['ops'])):
        try:
            si = cam.setups.createInput(adsk.cam.OperationTypes.MillingOperation)
            si.models = [body]
            st = cam.setups.add(si)
            st.name = su.upper() + ' - MINI CAM'
            s, P, log = job['stock'], st.parameters, []
            _set(P, 'job_stockMode', "'default'", log)
            _set(P, 'job_stockOffsetMode', "'simple'", log)
            _set(P, 'job_stockOffsetSides', '%.4f in' % max(0.0, s.get('side', 0)), log)
            _set(P, 'job_stockOffsetTop', '%.4f in' % max(0.0, s.get('top', 0)), log)
            _set(P, 'wcs_origin_mode', "'stockPoint'", log)
            _set(P, 'wcs_origin_boxPoint', "'%s'" % job.get('wcsPoint', 'top 1'), log)
            if su == 'op2':
                _set(P, 'wcs_orientation_flipZ', 'true', log)
            setups[su] = st
            done.append('setup ' + su.upper())
        except Exception:
            miss.append('setup ' + su + ': ' + traceback.format_exc().splitlines()[-1])
    tools = {}
    try:
        lib = adsk.cam.ToolLibrary.createFromJson(json.dumps(_tool_json(job)))
        jt = job.get('tools', [])
        for i in range(lib.count):
            tools[int(jt[i]['num']) if i < len(jt) else i + 1] = lib.item(i)
        done.append('%d tools' % lib.count)
    except Exception:
        miss.append('tool library: ' + traceback.format_exc().splitlines()[-1])
    # geometry lookups on the model
    faces = list(body.faces)

    def hole_faces(dia, pts):
        out = []
        for f in faces:
            if f.geometry.surfaceType != adsk.core.SurfaceTypes.CylinderSurfaceType:
                continue
            c = adsk.core.Cylinder.cast(f.geometry)
            if abs(c.radius - dia / 2 * IN) > 0.002:
                continue
            for p in pts:
                if abs(c.origin.x - p[0] * IN) < 0.003 and abs(c.origin.y - p[1] * IN) < 0.003:
                    out.append(f)
                    break
        return out

    def floor_face(loop):
        best = None
        for f in faces:
            if f.geometry.surfaceType != adsk.core.SurfaceTypes.PlaneSurfaceType:
                continue
            pt = f.pointOnFace
            ok, n = f.evaluator.getNormalAtPoint(pt)
            if n.z < 0.99 or pt.z > -0.0005:
                continue
            if _pip([pt.x / IN, pt.y / IN], loop):
                if not best or pt.z < best.pointOnFace.z:
                    best = f
        return best

    def bottom_edge():
        for f in faces:
            if f.geometry.surfaceType != adsk.core.SurfaceTypes.PlaneSurfaceType:
                continue
            ok, n = f.evaluator.getNormalAtPoint(f.pointOnFace)
            if n.z < -0.99:
                for lp in f.loops:
                    if lp.isOuter:
                        return lp.edges.item(0)
        return None

    nop = 0
    for o in job['ops']:
        st = setups.get(o.get('setup', 'op1'))
        strat = STRATEGY.get(o['type'])
        if not st or not strat:
            miss.append('op %s (%s): no Fusion strategy' % (o['name'], o['type']))
            continue
        try:
            oi = st.operations.createInput(strat)
            if o.get('tool') in tools:
                oi.tool = tools[o['tool']]
            oi.displayName = o['name']
            P = oi.parameters
            _set(P, 'tool_spindleSpeed', '%d rpm' % o['rpm'])
            _set(P, 'tool_feedCutting', '%.2f in/min' % o['feed'])
            _set(P, 'tool_feedPlunge', '%.2f in/min' % max(1, o.get('plunge') or o['feed'] * 0.3))
            if o.get('doc'):
                _set(P, 'maximumStepdown', '%.4f in' % o['doc'])
            if o.get('woc'):
                _set(P, 'optimalLoad', '%.4f in' % o['woc'])
                _set(P, 'maximumStepover', '%.4f in' % o['woc'])
            if o.get('leave'):
                _set(P, 'stockToLeave', '%.4f in' % o['leave'])
            if o['type'] == 'rest':
                _set(P, 'useRestMachining', 'true')
            op = st.operations.add(oi)
            sel = 'model'
            f = o.get('feat') or {}
            try:
                if strat in ('drill', 'bore', 'circular', 'thread') and f.get('kind') == 'holes':
                    hf = hole_faces(f['dia'], f['pts'])
                    if hf:
                        op.parameters.itemByName('holeFaces' if strat == 'drill' else 'circularFaces').value.value = hf
                        sel = '%d holes' % len(hf)
                elif strat in ('pocket2d', 'adaptive2d') and f.get('loop'):
                    ff = floor_face(f['loop'])
                    if ff:
                        v = op.parameters.itemByName('pockets').value
                        cs = v.getCurveSelections()
                        ps = cs.createNewPocketSelection()
                        ps.inputGeometry = [ff]
                        v.applyCurveSelections(cs)
                        sel = 'pocket floor'
                elif strat in ('contour2d', 'chamfer2d'):
                    e = bottom_edge() if f.get('kind') == 'profile' else None
                    if f.get('kind') == 'pocket' and f.get('loop'):
                        ff = floor_face(f['loop'])
                        e = ff.loops.item(0).edges.item(0) if ff else None
                    if e:
                        v = op.parameters.itemByName('contours').value
                        cs = v.getCurveSelections()
                        ch = cs.createNewChainSelection()
                        ch.inputGeometry = [e]
                        v.applyCurveSelections(cs)
                        sel = 'contour'
                if strat == 'drill' and o['type'] in ('tap', 'spot', 'ream'):
                    _set(op.parameters, 'cycleType', {'tap': "'tapping'", 'spot': "'drilling'", 'ream': "'reaming'"}[o['type']])
                if strat == 'drill' and o.get('cycle') in ('G83', 'G73'):
                    _set(op.parameters, 'cycleType', "'deep-drilling'" if o['cycle'] == 'G83' else "'chip-breaking'")
            except Exception:
                miss.append('geometry for ' + o['name'] + ' (select it by hand)')
            nop += 1
        except Exception:
            miss.append('op ' + o['name'] + ': ' + traceback.format_exc().splitlines()[-1])
    done.append('%d operations' % nop)
    _report(ui, done, miss)


def _report(ui, done, miss):
    msg = 'MINI CAM -> Fusion 360\n\nCreated: ' + ', '.join(done)
    if miss:
        msg += '\n\nCheck by hand:\n- ' + '\n- '.join(miss[:15])
    msg += '\n\nThen: Generate toolpaths (Ctrl+G) and Simulate.'
    ui.messageBox(msg)
