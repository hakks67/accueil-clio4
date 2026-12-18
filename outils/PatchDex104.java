import com.android.tools.smali.dexlib2.Opcodes;
import com.android.tools.smali.dexlib2.dexbacked.DexBackedDexFile;
import com.android.tools.smali.dexlib2.iface.*;
import com.android.tools.smali.dexlib2.iface.instruction.Instruction;
import com.android.tools.smali.dexlib2.iface.instruction.ReferenceInstruction;
import com.android.tools.smali.dexlib2.iface.reference.Reference;
import com.android.tools.smali.dexlib2.iface.reference.StringReference;
import com.android.tools.smali.dexlib2.immutable.*;
import com.android.tools.smali.dexlib2.immutable.instruction.*;
import com.android.tools.smali.dexlib2.iface.instruction.OneRegisterInstruction;
import com.android.tools.smali.dexlib2.writer.io.FileDataStore;
import com.android.tools.smali.dexlib2.immutable.reference.ImmutableStringReference;
import com.android.tools.smali.dexlib2.writer.pool.DexPool;
import java.io.*;
import java.util.*;

// Corrige FilePolicy721.validRelease (classes3.dex de la base 7.26) :
// le pont natif exigeait l'URL de l'ancien dépôt, donc aucune mise à jour
// Lanceur Hakan ne pouvait passer par le bouton. On remplace les deux
// constantes par notre dépôt / notre nom d'APK, sécurité inchangée
// (égalité exacte d'URL + version + SHA-256 64 hex).
public class PatchDex104 {
    static final Map<String,String> MAP = new HashMap<>();
    static {
        MAP.put("https://github.com/Roudousa-67/accueil2008/releases/download/v",
                "https://github.com/hakks67/accueil-clio4/releases/download/v");
        MAP.put("/Accueil2008GT_v", "/LanceurHakan_v");
    }
    static int replaced = 0;
    public static void main(String[] args) throws Exception {
        DexBackedDexFile dex = DexBackedDexFile.fromInputStream(
            Opcodes.getDefault(), new BufferedInputStream(new FileInputStream(args[0])));
        List<ClassDef> classes = new ArrayList<>();
        for (ClassDef c : dex.getClasses()) classes.add(patchClass(c));
        DexPool pool = new DexPool(Opcodes.getDefault());
        for (ClassDef c : classes) pool.internClass(c);
        pool.writeTo(new FileDataStore(new File(args[1])));
        System.out.println("remplacements=" + replaced);
        if (replaced != 2) throw new IllegalStateException("2 remplacements attendus, " + replaced);
    }
    static ClassDef patchClass(ClassDef c) {
        List<Method> methods = new ArrayList<>();
        for (Method m : c.getMethods()) methods.add(patchMethod(m));
        return new ImmutableClassDef(c.getType(), c.getAccessFlags(), c.getSuperclass(),
            c.getInterfaces(), c.getSourceFile(), c.getAnnotations(),
            c.getStaticFields(), c.getInstanceFields(),
            methods.stream().filter(PatchDex104::isDirect).collect(java.util.stream.Collectors.toList()),
            methods.stream().filter(m -> !isDirect(m)).collect(java.util.stream.Collectors.toList()));
    }
    static boolean isDirect(Method m) {
        int f = m.getAccessFlags();
        return (f & 0x8) != 0 || (f & 0x2) != 0 || (f & 0x10000) != 0 || m.getName().startsWith("<");
    }
    static Method patchMethod(Method m) {
        MethodImplementation impl = m.getImplementation();
        if (impl == null) return m;
        List<Instruction> insns = new ArrayList<>();
        for (Instruction insn : impl.getInstructions()) {
            if (insn instanceof ReferenceInstruction) {
                Reference ref = ((ReferenceInstruction) insn).getReference();
                if (ref instanceof StringReference && MAP.containsKey(((StringReference) ref).getString())) {
                    String to = MAP.get(((StringReference) ref).getString());
                    insns.add(new ImmutableInstruction21c(insn.getOpcode(),
                        ((OneRegisterInstruction) insn).getRegisterA(), new ImmutableStringReference(to)));
                    replaced++;
                    continue;
                }
            }
            insns.add(insn);
        }
        return new ImmutableMethod(m.getDefiningClass(), m.getName(), m.getParameters(),
            m.getReturnType(), m.getAccessFlags(), m.getAnnotations(), m.getHiddenApiRestrictions(),
            new ImmutableMethodImplementation(impl.getRegisterCount(), insns, impl.getTryBlocks(), impl.getDebugItems()));
    }
}
