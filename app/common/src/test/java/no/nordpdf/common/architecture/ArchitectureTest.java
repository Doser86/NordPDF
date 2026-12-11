package no.nordpdf.common.architecture;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import org.junit.jupiter.api.Test;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchRule;

/**
 * Module dependency-direction guardrails. Allowed direction: {@code saas → proprietary → common}
 * and {@code nordpdf → proprietary → common}.
 */
class ArchitectureTest {

    private static final JavaClasses commonClasses =
            new ClassFileImporter()
                    .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_JARS)
                    .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                    .importPackages("no.nordpdf.common");

    @Test
    void commonDoesNotDependOnCore() {
        ArchRule rule =
                noClasses()
                        .that()
                        .resideInAPackage("no.nordpdf.common..")
                        .should()
                        .dependOnClassesThat()
                        .resideInAPackage("no.nordpdf.SPDF..");
        rule.check(commonClasses);
    }

    @Test
    void commonDoesNotDependOnProprietary() {
        ArchRule rule =
                noClasses()
                        .that()
                        .resideInAPackage("no.nordpdf.common..")
                        .should()
                        .dependOnClassesThat()
                        .resideInAPackage("no.nordpdf.proprietary..");
        rule.check(commonClasses);
    }

    @Test
    void commonDoesNotDependOnSaas() {
        ArchRule rule =
                noClasses()
                        .that()
                        .resideInAPackage("no.nordpdf.common..")
                        .should()
                        .dependOnClassesThat()
                        .resideInAPackage("no.nordpdf.saas..");
        rule.check(commonClasses);
    }

    @Test
    void clusterInterfacesHaveNoImplementationDependencies() {
        ArchRule rule =
                noClasses()
                        .that()
                        .resideInAPackage("no.nordpdf.common.cluster..")
                        .should()
                        .dependOnClassesThat()
                        .resideInAnyPackage(
                                "no.nordpdf.proprietary..", "no.nordpdf.saas..");
        rule.check(commonClasses);
    }
}
