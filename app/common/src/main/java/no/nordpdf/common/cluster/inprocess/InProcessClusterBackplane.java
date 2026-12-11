package no.nordpdf.common.cluster.inprocess;

import lombok.extern.slf4j.Slf4j;

import no.nordpdf.common.cluster.ClusterBackplane;
import no.nordpdf.common.model.ApplicationProperties;

@Slf4j
public class InProcessClusterBackplane implements ClusterBackplane {

    private final ApplicationProperties applicationProperties;

    public InProcessClusterBackplane(ApplicationProperties applicationProperties) {
        this.applicationProperties = applicationProperties;
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public String backplaneType() {
        return "inprocess";
    }

    @Override
    public String localNodeId() {
        return applicationProperties.getCluster().resolvedNodeId();
    }
}
