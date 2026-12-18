import com.android.tools.smali.dexlib2.Opcode;
import com.android.tools.smali.dexlib2.Opcodes;
import com.android.tools.smali.dexlib2.dexbacked.DexBackedDexFile;
import com.android.tools.smali.dexlib2.iface.*;
import com.android.tools.smali.dexlib2.immutable.*;
import com.android.tools.smali.dexlib2.immutable.instruction.*;
import com.android.tools.smali.dexlib2.immutable.reference.*;
import com.android.tools.smali.dexlib2.writer.io.FileDataStore;
import com.android.tools.smali.dexlib2.writer.pool.DexPool;
import java.io.*;
import java.util.*;

// 1.0.5 : étend Sys.openAction(Context,String) (classes.dex de la base 7.26).
// En plus d'une action Android classique, accepte "component:pkg/classe"
// pour ouvrir un écran précis d'une autre application — ici l'écran
// « Infos voiture » d'origine du Junsun (com.ts.MainUI /
// com.ts.can.CanBaseCarInfoActivity), seul endroit où les données du
// boîtier CAN Renault sont visibles. Comportement inchangé sinon ;
// toute erreur renvoie false (message clair côté interface).
public class PatchDex105 {
    static int patched = 0;
    public static void main(String[] args) throws Exception {
        DexBackedDexFile dex = DexBackedDexFile.fromInputStream(
            Opcodes.getDefault(), new BufferedInputStream(new FileInputStream(args[0])));
        List<ClassDef> classes = new ArrayList<>();
        for (ClassDef c : dex.getClasses()) classes.add(patchClass(c));
        DexPool pool = new DexPool(Opcodes.getDefault());
        for (ClassDef c : classes) pool.internClass(c);
        pool.writeTo(new FileDataStore(new File(args[1])));
        System.out.println("methodes_patchées=" + patched);
        if (patched != 1) throw new IllegalStateException("1 méthode attendue, " + patched);
    }
    static ClassDef patchClass(ClassDef c) {
        if (!c.getType().equals("Lfr/gtline/accueil2008/Sys;")) return c;
        List<Method> direct = new ArrayList<>(), virt = new ArrayList<>();
        for (Method m : c.getMethods()) {
            Method mm = m;
            if (m.getName().equals("openAction") && m.getParameters().size() == 2) { mm = openAction(m); patched++; }
            (isDirect(m) ? direct : virt).add(mm);
        }
        return new ImmutableClassDef(c.getType(), c.getAccessFlags(), c.getSuperclass(),
            c.getInterfaces(), c.getSourceFile(), c.getAnnotations(),
            c.getStaticFields(), c.getInstanceFields(), direct, virt);
    }
    static boolean isDirect(Method m) {
        int f = m.getAccessFlags();
        return (f & 0x8) != 0 || (f & 0x2) != 0 || (f & 0x10000) != 0 || m.getName().startsWith("<");
    }
    // Registres : v0..v3 travail, p0=v4 (Context), p1=v5 (String). Total 6.
    static Method openAction(Method m) {
        List<com.android.tools.smali.dexlib2.iface.instruction.Instruction> ins = new ArrayList<>();
        // try {
        ins.add(new ImmutableInstruction21c(Opcode.CONST_STRING, 0, new ImmutableStringReference("component:"))); // 0
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 5, 0, 0, 0, 0,
            new ImmutableMethodReference("Ljava/lang/String;", "startsWith",
                Arrays.asList("Ljava/lang/String;"), "Z"))); // 1
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_RESULT, 0)); // 2
        ins.add(new ImmutableInstruction21t(Opcode.IF_EQZ, 0, 13)); // 3 -> normal (index 16)
        ins.add(new ImmutableInstruction21s(Opcode.CONST_16, 0, 10)); // 4
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 5, 0, 0, 0, 0,
            new ImmutableMethodReference("Ljava/lang/String;", "substring",
                Arrays.asList("I"), "Ljava/lang/String;"))); // 5
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_RESULT_OBJECT, 0)); // 6 v0=pkg/classe
        ins.add(new ImmutableInstruction21c(Opcode.CONST_STRING, 1, new ImmutableStringReference("/"))); // 7
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 0, 1, 0, 0, 0,
            new ImmutableMethodReference("Ljava/lang/String;", "indexOf",
                Arrays.asList("Ljava/lang/String;"), "I"))); // 8
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_RESULT, 1)); // 9 v1=pos /
        ins.add(new ImmutableInstruction21t(Opcode.IF_LEZ, 1, 15)); // 10 -> echec (index 25)
        ins.add(new ImmutableInstruction11n(Opcode.CONST_4, 2, 0)); // 11
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 3, 0, 2, 1, 0, 0,
            new ImmutableMethodReference("Ljava/lang/String;", "substring",
                Arrays.asList("I", "I"), "Ljava/lang/String;"))); // 12
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_RESULT_OBJECT, 2)); // 13 v2=pkg
        ins.add(new ImmutableInstruction22b(Opcode.ADD_INT_LIT8, 3, 1, 1)); // 14
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 0, 3, 0, 0, 0,
            new ImmutableMethodReference("Ljava/lang/String;", "substring",
                Arrays.asList("I"), "Ljava/lang/String;"))); // 15
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_RESULT_OBJECT, 3)); // 16 v3=classe
        ins.add(new ImmutableInstruction21c(Opcode.NEW_INSTANCE, 0,
            new ImmutableTypeReference("Landroid/content/Intent;"))); // 17
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_DIRECT, 1, 0, 0, 0, 0, 0,
            new ImmutableMethodReference("Landroid/content/Intent;", "<init>",
                Collections.emptyList(), "V"))); // 18
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 3, 0, 2, 3, 0, 0,
            new ImmutableMethodReference("Landroid/content/Intent;", "setClassName",
                Arrays.asList("Ljava/lang/String;", "Ljava/lang/String;"),
                "Landroid/content/Intent;"))); // 19
        ins.add(new ImmutableInstruction10t(Opcode.GOTO, 6)); // 20 -> flags (index 26)
        // normal : new Intent(action)  (index 21)
        ins.add(new ImmutableInstruction21c(Opcode.NEW_INSTANCE, 0,
            new ImmutableTypeReference("Landroid/content/Intent;"))); // 21
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_DIRECT, 2, 0, 5, 0, 0, 0,
            new ImmutableMethodReference("Landroid/content/Intent;", "<init>",
                Arrays.asList("Ljava/lang/String;"), "V"))); // 22
        ins.add(new ImmutableInstruction10t(Opcode.GOTO, 3)); // 23 -> flags (index 26)
        // echec format (index 24)
        ins.add(new ImmutableInstruction11n(Opcode.CONST_4, 0, 0)); // 24
        ins.add(new ImmutableInstruction11x(Opcode.RETURN, 0)); // 25
        // flags + start (index 26)
        ins.add(new ImmutableInstruction21ih(Opcode.CONST_HIGH16, 1, 0x10000000)); // 26
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 0, 1, 0, 0, 0,
            new ImmutableMethodReference("Landroid/content/Intent;", "addFlags",
                Arrays.asList("I"), "Landroid/content/Intent;"))); // 27
        ins.add(new ImmutableInstruction35c(Opcode.INVOKE_VIRTUAL, 2, 4, 0, 0, 0, 0,
            new ImmutableMethodReference("Landroid/content/Context;", "startActivity",
                Arrays.asList("Landroid/content/Intent;"), "V"))); // 28
        ins.add(new ImmutableInstruction11n(Opcode.CONST_4, 0, 1)); // 29
        ins.add(new ImmutableInstruction11x(Opcode.RETURN, 0)); // 30
        // catch (index 31)
        ins.add(new ImmutableInstruction11x(Opcode.MOVE_EXCEPTION, 0)); // 31
        ins.add(new ImmutableInstruction11n(Opcode.CONST_4, 0, 0)); // 32
        ins.add(new ImmutableInstruction11x(Opcode.RETURN, 0)); // 33
        // Adresses en unités de code : calculées depuis les formats.
        int[] addr = new int[ins.size()];
        int a = 0;
        for (int i = 0; i < ins.size(); i++) { addr[i] = a; a += ins.get(i).getCodeUnits(); }
        // Corrige les branchements (offsets relatifs à l'instruction).
        ins.set(3, new ImmutableInstruction21t(Opcode.IF_EQZ, 0, addr[21] - addr[3]));
        ins.set(10, new ImmutableInstruction21t(Opcode.IF_LEZ, 1, addr[24] - addr[10]));
        ins.set(20, new ImmutableInstruction10t(Opcode.GOTO, addr[26] - addr[20]));
        ins.set(23, new ImmutableInstruction10t(Opcode.GOTO, addr[26] - addr[23]));
        List<TryBlock<? extends ExceptionHandler>> tries = Arrays.asList(
            new ImmutableTryBlock(0, addr[31], Arrays.asList(
                new ImmutableExceptionHandler("Ljava/lang/Throwable;", addr[31]))));
        return new ImmutableMethod(m.getDefiningClass(), m.getName(), m.getParameters(),
            m.getReturnType(), m.getAccessFlags(), m.getAnnotations(), m.getHiddenApiRestrictions(),
            new ImmutableMethodImplementation(6, ins, tries, null));
    }
}
