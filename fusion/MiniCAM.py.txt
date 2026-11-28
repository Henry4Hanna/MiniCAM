# MINI CAM for Autodesk Fusion 360 — by Ryan Nguyen
# Opens MINI CAM in a docked palette. The app can pull the selected sketch / profile / flat face as DXF,
# the selected body (or the whole design) as STL, and save the posted G-code next to your files.
import adsk.core, adsk.fusion, traceback, os, sys, json, tempfile

_app = None
_ui = None
_handlers = []
CMD_ID = 'MiniCAM_Show'
PAL_ID = 'MiniCAM_Palette'
PANELS = ('SolidScriptsAddinsPanel', 'CAMScriptsAddinsPanel')
HERE = os.path.dirname(os.path.realpath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)


def _design():
    doc = _app.activeDocument
    if not doc:
        return None
    return adsk.fusion.Design.cast(doc.products.itemByProductType('DesignProductType'))


def _info():
    d = _design()
    doc = _app.activeDocument
    return {'ok': True, 'doc': doc.name if doc else '',
            'units': d.unitsManager.defaultLengthUnits if d else 'mm',
            'sel': _ui.activeSelections.count}


def _get_dxf():
    d = _design()
    if not d:
        return {'ok': False, 'err': 'Open a design first'}
    sk, tmp = None, None
    sel = _ui.activeSelections
    for i in range(sel.count):
        e = sel.item(i).entity
        s = adsk.fusion.Sketch.cast(e)
        if s:
            sk = s
            break
        p = adsk.fusion.Profile.cast(e)
        if p:
            sk = p.parentSketch
            break
        c = adsk.fusion.SketchCurve.cast(e)
        if c:
            sk = c.parentSketch
            break
        f = adsk.fusion.BRepFace.cast(e)
        if f and f.geometry.surfaceType == adsk.core.SurfaceTypes.PlaneSurfaceType:
            comp = f.body.parentComponent
            tmp = comp.sketches.add(f)
            tmp.project(f)
            sk = tmp
            break
    if not sk:
        return {'ok': False, 'err': 'Select a sketch, a profile or a flat face first'}
    path = os.path.join(tempfile.gettempdir(), 'minicam_export.dxf')
    try:
        sk.saveAsDXF(path)
        with open(path, 'r', errors='replace') as fh:
            txt = fh.read()
    finally:
        if tmp:
            tmp.deleteMe()
    name = (sk.name or 'SKETCH') if not tmp else 'FACE'
    return {'ok': True, 'name': name + '.dxf', 'dxf': txt}


def _get_stl():
    d = _design()
    if not d:
        return {'ok': False, 'err': 'Open a design first'}
    ent, name = None, ''
    sel = _ui.activeSelections
    for i in range(sel.count):
        e = sel.item(i).entity
        b = adsk.fusion.BRepBody.cast(e)
        if b:
            ent, name = b, b.name
            break
        o = adsk.fusion.Occurrence.cast(e)
        if o:
            ent, name = o, o.name
            break
        f = adsk.fusion.BRepFace.cast(e)
        if f:
            ent, name = f.body, f.body.name
            break
    if not ent:
        ent, name = d.rootComponent, d.rootComponent.name
    bb = ent.boundingBox
    path = os.path.join(tempfile.gettempdir(), 'minicam_export.stl')
    em = d.exportManager
    o = em.createSTLExportOptions(ent, path)
    o.isBinaryFormat = False
    o.meshRefinement = adsk.fusion.MeshRefinementSettings.MeshRefinementMedium
    o.sendToPrintUtility = False
    em.execute(o)
    with open(path, 'r', errors='replace') as fh:
        txt = fh.read()
    # bounding box in cm (Fusion's internal unit) lets the app work out the STL scale
    ext = max(bb.maxPoint.x - bb.minPoint.x, bb.maxPoint.y - bb.minPoint.y, bb.maxPoint.z - bb.minPoint.z)
    return {'ok': True, 'name': (name or 'BODY') + '.stl', 'stl': txt, 'extCm': ext}


def _save_nc(data):
    dlg = _ui.createFileDialog()
    dlg.title = 'Save G-code (MINI CAM)'
    dlg.filter = 'NC programs (*.nc;*.tap;*.gcd;*.mpf;*.txt);;All files (*.*)'
    dlg.initialFilename = data.get('name') or 'PART.nc'
    if dlg.showSave() != adsk.core.DialogResults.DialogOK:
        return {'ok': False, 'err': 'cancelled'}
    with open(dlg.filename, 'w', newline='\r\n') as fh:
        fh.write(data.get('code', ''))
    return {'ok': True, 'path': dlg.filename}


class _FromHTML(adsk.core.HTMLEventHandler):
    def notify(self, args):
        a = adsk.core.HTMLEventArgs.cast(args)
        try:
            act = a.action
            if act in ('htmlLoaded', 'response'):
                return
            data = json.loads(a.data) if a.data else {}
            if act == 'hello':
                r = _info()
            elif act == 'dxf':
                r = _get_dxf()
            elif act == 'stl':
                r = _get_stl()
            elif act == 'saveNC':
                r = _save_nc(data)
            elif act == 'job':
                import MiniCAMJob
                MiniCAMJob.build_job(data, _app, _ui)
                r = {'ok': True}
            else:
                r = {'ok': False, 'err': 'unknown action ' + act}
            a.returnData = json.dumps(r)
        except Exception:
            a.returnData = json.dumps({'ok': False, 'err': traceback.format_exc()})


class _Execute(adsk.core.CommandEventHandler):
    def notify(self, args):
        try:
            pal = _ui.palettes.itemById(PAL_ID)
            if not pal:
                html = os.path.join(HERE, 'app', 'index.html')
                pal = _ui.palettes.add(PAL_ID, 'MINI CAM', html, True, True, True, 460, 860, True)
                pal.dockingState = adsk.core.PaletteDockingStates.PaletteDockStateRight
                h = _FromHTML()
                pal.incomingFromHTML.add(h)
                _handlers.append(h)
            else:
                pal.isVisible = True
        except Exception:
            _ui.messageBox('MINI CAM:\n' + traceback.format_exc())


class _Created(adsk.core.CommandCreatedEventHandler):
    def notify(self, args):
        h = _Execute()
        args.command.execute.add(h)
        _handlers.append(h)


def run(context):
    global _app, _ui
    try:
        _app = adsk.core.Application.get()
        _ui = _app.userInterface
        cd = _ui.commandDefinitions.itemById(CMD_ID)
        if not cd:
            cd = _ui.commandDefinitions.addButtonDefinition(
                CMD_ID, 'MINI CAM', 'Open MINI CAM — DXF / STL to G-code (by Ryan Nguyen)',
                os.path.join(HERE, 'resources'))
        h = _Created()
        cd.commandCreated.add(h)
        _handlers.append(h)
        for pid in PANELS:
            p = _ui.allToolbarPanels.itemById(pid)
            if p and not p.controls.itemById(CMD_ID):
                p.controls.addCommand(cd)
    except Exception:
        if _ui:
            _ui.messageBox('MINI CAM failed to start:\n' + traceback.format_exc())


def stop(context):
    try:
        pal = _ui.palettes.itemById(PAL_ID)
        if pal:
            pal.deleteMe()
        for pid in PANELS:
            p = _ui.allToolbarPanels.itemById(pid)
            c = p.controls.itemById(CMD_ID) if p else None
            if c:
                c.deleteMe()
        cd = _ui.commandDefinitions.itemById(CMD_ID)
        if cd:
            cd.deleteMe()
    except Exception:
        pass
