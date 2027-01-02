"""Monta «Guardar en Criterio.shortcut» sin firmar. Se firma en el Mac: shortcuts sign --mode anyone -i X -o Y. No lleva ninguna clave."""
import plistlib,uuid,sys
U=lambda:str(uuid.uuid4()).upper()
O='\ufffc'
def sal(u,n):return{'OutputUUID':u,'Type':'ActionOutput','OutputName':n}
def adj(v):return{'Value':v,'WFSerializationType':'WFTextTokenAttachment'}
def txt(*p):
    s='';a={}
    for x in p:
        if isinstance(x,dict):a[f'{{{len(s)}, 1}}']=x;s+=O   # todo es ASCII/BMP: una unidad por carácter
        else:s+=x
    return{'Value':{'string':s,**({'attachmentsByRange':a} if a else {})},'WFSerializationType':'WFTextTokenString'}
def dic(**k):return{'Value':{'WFDictionaryFieldValueItems':[{'WFItemType':0,'WFKey':txt(n.replace('_','-')),'WFValue':v} for n,v in k.items()]},'WFSerializationType':'WFDictionaryFieldValue'}
def act(i,**p):return{'WFWorkflowActionIdentifier':'is.workflow.actions.'+i,'WFWorkflowActionParameters':p}
def si(g,m,v=None):
    p={'GroupingIdentifier':g,'WFControlFlowMode':m}
    if v:p.update(WFCondition=100,WFInput={'Type':'Variable','Variable':adj(v)}) # 100 = tiene algún valor
    return act('conditional',**p)
clave,limpia,enl,texto,b64,fecha,azar,resp,cont=[U() for _ in range(9)];g1,g2=U(),U()
L=sal(enl,'URLs')
A=[
 act('gettext',UUID=clave,WFTextActionText=''),
 act('text.replace',UUID=limpia,WFInput=txt(sal(clave,'Text')),WFReplaceTextFind='\\s',WFReplaceTextReplace='',WFReplaceTextRegularExpression=True),
 act('detect.link',UUID=enl,WFInput=adj({'Type':'ExtensionInput'})),
 si(g1,0,L),
 act('gettext',UUID=texto,WFTextActionText=txt(L)),
 act('base64encode',UUID=b64,WFInput=adj(sal(texto,'Text')),WFEncodeMode='Encode',WFBase64LineBreakMode='None'),
 act('format.date',UUID=fecha,WFDate=txt({'Type':'CurrentDate'}),WFDateFormatStyle='Custom',WFDateFormat='yyyyMMddHHmmss'),
 act('number.random',UUID=azar,WFRandomNumberMinimum='1000',WFRandomNumberMaximum='9999'),
 act('downloadurl',UUID=resp,WFURL=txt('https://api.github.com/repos/lolasarteweeks-dotcom/criterio-datos/contents/cola/atajo-',sal(fecha,'Formatted Date'),'-',sal(azar,'Random Number'),'.txt'),
  WFHTTPMethod='PUT',ShowHeaders=True,WFHTTPHeaders=dic(Authorization=txt('Bearer ',sal(limpia,'Updated Text')),Accept=txt('application/vnd.github+json')),
  WFHTTPBodyType='JSON',WFJSONValues=dic(message=txt('Enlace desde Compartir'),content=txt(sal(b64,'Base64 Encoded')))),
 act('getvalueforkey',UUID=cont,WFInput=adj(sal(resp,'Contents of URL')),WFGetDictionaryValueType='Value',WFDictionaryKey='commit'),
 si(g2,0,sal(cont,'Dictionary Value')),
 act('notification',WFNotificationActionTitle='Guardado en Criterio',WFNotificationActionBody='Te espera en Por ordenar.',WFNotificationActionSound=False),
 si(g2,1),
 act('alert',WFAlertActionTitle='No se ha guardado',WFAlertActionMessage='La clave no vale o ha caducado. Copia la clave otra vez desde Criterio.',WFAlertActionCancelButtonShown=False),
 si(g2,2),
 si(g1,1),
 act('alert',WFAlertActionTitle='No hay ningún enlace',WFAlertActionMessage='Compártelo desde una publicación de Instagram, TikTok o Pinterest.',WFAlertActionCancelButtonShown=False),
 si(g1,2),
]
W={'WFWorkflowMinimumClientVersion':900,'WFWorkflowMinimumClientVersionString':'900','WFWorkflowClientVersion':'2605.0.5','WFWorkflowHasOutputFallback':False,'WFWorkflowHasShortcutInputVariables':True,
 'WFWorkflowIcon':{'WFWorkflowIconStartColor':255,'WFWorkflowIconGlyphNumber':59511},
 'WFWorkflowImportQuestions':[{'ActionIndex':0,'Category':'Parameter','DefaultValue':'','ParameterKey':'WFTextActionText','Text':'Pega aquí la clave de Criterio'}],
 'WFWorkflowInputContentItemClasses':['WFURLContentItem','WFStringContentItem','WFRichTextContentItem','WFSafariWebPageContentItem','WFArticleContentItem'],
 'WFWorkflowOutputContentItemClasses':[],'WFWorkflowTypes':['ActionExtension'],'WFQuickActionSurfaces':[],
 'WFWorkflowNoInputBehavior':{'Name':'WFWorkflowNoInputBehaviorGetClipboard','Parameters':{}},'WFWorkflowActions':A}
with open(sys.argv[1],'wb') as f:plistlib.dump(W,f,fmt=plistlib.FMT_BINARY)
print(len(A),'acciones')
